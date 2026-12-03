const Shop = require('../models/Shop')
const Product = require('../models/Product')
const User = require('../models/User')

// Fix: none of these handlers caught errors. A bad shop ID or a database
// hiccup became an unhandled rejection: a raw error for the user, or on
// some Express setups a crash that takes the API down for everyone.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

// Fix: search text went straight into a regex, so typing "(" broke the
// search and very long patterns could slow the database down.
const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const MAX_LIMIT = 50

// Fix: create/update saved the whole request body. A seller could send
// extra fields to fake a rating or review count, give themselves a badge,
// add fake followers, or even change the shop's owner. Only these fields
// can now be set by a seller.
const SELLER_EDITABLE_FIELDS = [
  'name', 'description', 'category', 'logo', 'icon', 'color', 'gradient', 'location',
]
// Admins can additionally manage these
const ADMIN_EDITABLE_FIELDS = [...SELLER_EDITABLE_FIELDS, 'badge', 'isActive']

const pickFields = (body, allowed) => {
  const out = {}
  for (const key of allowed) {
    if (body[key] !== undefined) out[key] = body[key]
  }
  // Only accept the three known gradient parts
  if (out.gradient && typeof out.gradient === 'object') {
    const { from, to, direction } = out.gradient
    out.gradient = { from, to, direction }
  } else {
    delete out.gradient
  }
  return out
}

// @route   GET /api/shops
exports.getShops = asyncHandler(async (req, res) => {
  const { category, search, sort, owner } = req.query
  // Fix: ?limit=100000 could dump every shop in one request
  const page  = Math.max(1, parseInt(req.query.page, 10) || 1)
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(req.query.limit, 10) || 12))

  const query = { isActive: true }

  if (owner) query.owner = owner
  if (category && category !== 'All') query.category = category
  if (search) {
    const safe = escapeRegex(String(search).slice(0, 100))
    query.$or = [
      { name:        { $regex: safe, $options: 'i' } },
      { description: { $regex: safe, $options: 'i' } },
      { location:    { $regex: safe, $options: 'i' } },
    ]
  }

  let sortObj = { createdAt: -1 }
  if (sort === 'rating')  sortObj = { rating: -1 }
  if (sort === 'reviews') sortObj = { numReviews: -1 }
  if (sort === 'name')    sortObj = { name: 1 }

  const total = await Shop.countDocuments(query)
  const shops = await Shop.find(query)
    .populate('owner', 'name email')
    .populate('productCount')
    .sort(sortObj)
    .skip((page - 1) * limit)
    .limit(limit)

  res.status(200).json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit),
    shops,
  })
})

// @route   GET /api/shops/mine
// Returns ALL shops owned by the logged-in user (active or not),
// so the user can see/switch to a deactivated shop too — unlike
// the public getShops route which filters isActive:true and paginates.
exports.getMyShops = asyncHandler(async (req, res) => {
  const shops = await Shop.find({ owner: req.user.id })
    .populate('productCount')
    .sort({ createdAt: -1 })

  res.status(200).json({
    success: true,
    count: shops.length,
    shops,
  })
})

// @route   GET /api/shops/:id
exports.getShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findById(req.params.id)
    .populate('owner', 'name email')
    .populate('productCount')

  if (!shop) {
    return res.status(404).json({ success: false, message: 'Shop not found' })
  }

  res.status(200).json({ success: true, shop })
})

// @route   POST /api/shops
exports.createShop = asyncHandler(async (req, res) => {
  const data = pickFields(req.body || {}, SELLER_EDITABLE_FIELDS)
  data.owner = req.user.id

  const shop = await Shop.create(data)

  // Upgrade user role to shopowner so they can manage their shop
  await User.findByIdAndUpdate(req.user.id, { role: 'shopowner' })

  res.status(201).json({ success: true, shop })
})

// @route   PUT /api/shops/:id
exports.updateShop = asyncHandler(async (req, res) => {
  let shop = await Shop.findById(req.params.id)

  if (!shop) {
    return res.status(404).json({ success: false, message: 'Shop not found' })
  }

  if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' })
  }

  const allowed = req.user.role === 'admin' ? ADMIN_EDITABLE_FIELDS : SELLER_EDITABLE_FIELDS
  const updates = pickFields(req.body || {}, allowed)

  shop = await Shop.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  })

  res.status(200).json({ success: true, shop })
})

// @route   DELETE /api/shops/:id
exports.deleteShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findById(req.params.id)

  if (!shop) {
    return res.status(404).json({ success: false, message: 'Shop not found' })
  }

  if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' })
  }

  await shop.deleteOne()
  await Product.deleteMany({ shop: req.params.id })

  res.status(200).json({ success: true, message: 'Shop deleted' })
})

// @route   POST /api/shops/:id/follow
exports.followShop = asyncHandler(async (req, res) => {
  const shop = await Shop.findById(req.params.id)

  if (!shop) {
    return res.status(404).json({ success: false, message: 'Shop not found' })
  }

  const isFollowing = shop.followers.includes(req.user.id)

  if (isFollowing) {
    shop.followers = shop.followers.filter((f) => f.toString() !== req.user.id)
  } else {
    shop.followers.push(req.user.id)
  }

  await shop.save()

  res.status(200).json({
    success: true,
    following: !isFollowing,
    followers: shop.followers.length,
  })
})