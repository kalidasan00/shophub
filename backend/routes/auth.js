const express = require('express')
const router = express.Router()
const {
  register, login, googleLogin, logout, getMe, updateProfile, updatePassword, becomeSeller,
} = require('../controllers/authController')
const { protect } = require('../middleware/auth')

router.post('/register', register)
router.post('/login', login)
router.post('/google', googleLogin) // New: Google sign-in

// Fix: logout existed in the controller but had no route, so the logout
// request returned 404 and the login cookie was never cleared: users
// could not actually log out. No `protect` here, so an expired session
// can still be cleared.
router.post('/logout', logout)

router.get('/me', protect, getMe)
router.put('/update', protect, updateProfile)
router.put('/password', protect, updatePassword)
router.put('/become-seller', protect, becomeSeller) // Fix: also had no route

module.exports = router