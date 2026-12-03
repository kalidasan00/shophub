const User = require('../models/User')
const jwt = require('jsonwebtoken')
const { OAuth2Client } = require('google-auth-library')

// Checks Google sign-in tokens. Only the Client ID is needed (no secret).
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

// Emails are stored in lowercase, so look them up in lowercase too
const normaliseEmail = (email) => String(email || '').trim().toLowerCase()

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  })
}

// Fix: token used to be returned in the JSON body for the frontend to
// store in localStorage, which any injected script (XSS) can read. It's
// now set as an httpOnly cookie instead — JavaScript on the page can't
// access it at all, even if an XSS hole exists elsewhere on the site.
// `secure` is on in production so the cookie only ever travels over
// HTTPS.
//
// Fix: sameSite was 'strict', which is the most restrictive setting —
// across browsers this is known to unreliably block the cookie from
// being sent on requests between different ports on localhost (e.g.
// frontend on :3000, backend on :5000), even though they share the
// same domain. That's exactly this setup, and it's why login appeared
// to succeed (200 + user in the response) but every subsequent request
// came back 401 — the cookie was set but the browser wouldn't attach it
// on the next request. 'lax' still blocks genuinely cross-site requests
// (CSRF protection intact) but works reliably for this same-domain,
// different-port local dev setup. This is the standard recommendation
// for this exact frontend/backend split.
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000 // keep in sync with JWT_EXPIRE

// When the live frontend and backend are on DIFFERENT domains (e.g.
// shophub.vercel.app and an API on Render/Railway), browsers will not
// send a 'lax' cookie with API requests, so every login looks logged out.
// In that case set COOKIE_SAMESITE=none in the backend's production .env
// ('none' requires HTTPS, which `secure` below already enforces).
const COOKIE_SAMESITE = process.env.COOKIE_SAMESITE || 'lax'
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production' || COOKIE_SAMESITE === 'none',
  sameSite: COOKIE_SAMESITE,
})

const sendToken = (user, statusCode, res) => {
  const token = generateToken(user._id)

  res.cookie('token', token, { ...cookieOptions(), maxAge: COOKIE_MAX_AGE_MS })

  res.status(statusCode).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
  })
}

// @route   POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, password } = req.body
  const email = normaliseEmail(req.body.email)
  // Fix: `role` used to be read straight from req.body, so anyone could
  // register with { "role": "admin" } and grant themselves full admin
  // access. Public registration is now hardcoded to 'customer' — the
  // only supported way to become a seller is the existing becomeSeller
  // endpoint, and admin accounts should only be created by an existing
  // admin through a separate protected route, never here.

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Please fill all fields' })
  }

  const userExists = await User.findOne({ email })
  if (userExists) {
    return res.status(400).json({ success: false, message: 'Email already registered' })
  }

  const user = await User.create({ name, email, password, role: 'customer' })
  sendToken(user, 201, res)
})

// @route   POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { password } = req.body
  // Fix: "John@Gmail.com" failed to log in because emails are saved in
  // lowercase but were looked up exactly as typed
  const email = normaliseEmail(req.body.email)

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' })
  }

  const user = await User.findOne({ email }).select('+password')
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' })
  }

  // Accounts created with Google have no password yet
  if (!user.password) {
    return res.status(401).json({ success: false, message: 'This account uses Google sign-in. Use "Continue with Google".' })
  }

  const isMatch = await user.matchPassword(password)
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' })
  }

  if (user.isActive === false) {
    return res.status(403).json({ success: false, message: 'This account has been deactivated' })
  }

  sendToken(user, 200, res)
})

// @route   POST /api/auth/google
// The frontend sends the token Google gave the browser. We check it with
// Google, then find or create the user and log them in with our own cookie,
// exactly like a password login.
exports.googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body

  if (!credential || typeof credential !== 'string') {
    return res.status(400).json({ success: false, message: 'Missing Google sign-in token' })
  }
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(500).json({ success: false, message: 'Google sign-in is not set up on the server' })
  }

  let payload
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    })
    payload = ticket.getPayload()
  } catch {
    return res.status(401).json({ success: false, message: 'Google sign-in failed. Please try again.' })
  }

  if (!payload?.email || !payload.email_verified) {
    return res.status(401).json({ success: false, message: 'Your Google email is not verified' })
  }

  const email = normaliseEmail(payload.email)
  const googleId = payload.sub

  // 1. Returning Google user
  let user = await User.findOne({ googleId })

  if (!user) {
    // 2. Existing email/password account with the same email: link it.
    // Safe because Google has verified the person owns this email.
    user = await User.findOne({ email })
    if (user) {
      user.googleId = googleId
      if (!user.avatar && payload.picture) user.avatar = payload.picture
      await user.save()
    } else {
      // 3. Brand-new customer
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId,
        avatar: payload.picture || '',
        role: 'customer',
      })
    }
  }

  if (user.isActive === false) {
    return res.status(403).json({ success: false, message: 'This account has been deactivated' })
  }

  sendToken(user, 200, res)
})

// @route   POST /api/auth/logout
// New: previously there was no way to actually clear the httpOnly
// cookie from the client (JS can't delete an httpOnly cookie directly).
// The frontend now needs to call this on logout.
exports.logout = asyncHandler(async (req, res) => {
  res.cookie('token', '', { ...cookieOptions(), expires: new Date(0) })
  res.status(200).json({ success: true, message: 'Logged out' })
})

// @route   GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
  if (!user) {
    // Fix: previously returned { success: true, user: null } if the
    // account was deleted after the JWT was issued (token stays valid
    // until it expires) — now returns a proper 404 instead.
    return res.status(404).json({ success: false, message: 'User not found' })
  }
  res.status(200).json({ success: true, user })
})

// @route   PUT /api/auth/update
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, phone, address },
    { new: true, runValidators: true }
  )
  res.status(200).json({ success: true, user })
})

// @route   PUT /api/auth/password
exports.updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const user = await User.findById(req.user.id).select('+password')

  // Google-only accounts have no current password to check
  if (!user.password) {
    return res.status(400).json({ success: false, message: 'This account signs in with Google and has no password to change' })
  }

  const isMatch = await user.matchPassword(currentPassword)
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' })
  }

  user.password = newPassword
  await user.save()
  sendToken(user, 200, res)
})

// @route   PUT /api/auth/become-seller
exports.becomeSeller = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' })
  }

  if (user.role === 'shopowner' || user.role === 'admin') {
    return sendToken(user, 200, res)
  }

  user.role = 'shopowner'
  await user.save()

  sendToken(user, 200, res)
})