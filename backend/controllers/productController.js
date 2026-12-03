const mongoose = require('mongoose')
const Product = require('../models/Product')
const Shop = require('../models/Shop')
const Order = require('../models/Order')

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id)

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

// Fix: createProduct/updateProduct used to pass req.body straight into
// Mongoose, so a vendor could set fields they have no business touching —
// rating, numReviews, reviews (overwrite/wipe them directly), isActive
// (self-approve past moderation), or even shop (reassign the product to
// a shop they don't own, since ownership was only checked against the
// *current* shop). This whitelist matches the actual editable fields in
// models/Product.js; anything else in the request body is silently
// ignored instead of applied.
const EDITABLE_PRODUCT_FIELDS = [
  'name', 'description', 'price', 'originalPrice', 'category',
  'icon', 'images', 'sizes', 'colors', 'stock', 'tag',
]

function pickEditableFields(body) {
  const out = {}
  for (const key of EDITABLE_PRODUCT_FIELDS) {
    if (body[key] !== undefined) out[key] = body[key]
  }
  return out
}

// Fix: price and stock were never checked here. A negative price, a
// "sale" price higher than the original, or negative/decimal stock could
// be saved. Returns an error message, or null when the values are fine.
function validateProductNumbers(fields) {
  if (fields.price !== undefined) {
    const price = Number(fields.price)
    if (!Number.isFinite(price) || price < 0) return 'Price must be 0 or more'
    fields.price = price
  }
  if (fields.originalPrice !== undefined && fields.originalPrice !== null && fields.originalPrice !== '') {
    const original = Number(fields.originalPrice)
    if (!Number.isFinite(original) || original < 0) return 'Original price must be 0 or more'
    fields.originalPrice = original
  }
  if (fields.stock !== undefined) {
    const stock = Number(fields.stock)
    if (!Number.isInteger(stock) || stock < 0) return 'Stock must be a whole number, 0 or more'
    fields.stock = stock
  }
  return null
}

// Fix: `search` was interpolated directly into a $regex. An unbalanced
// pattern (e.g. "product(") threw a regex syntax error and crashed the
// request; a pathological pattern could also make MongoDB spend
// excessive CPU evaluating it (ReDoS) — a cheap denial-of-service vector
// on a public search box. Escaping special characters means the search
// term is always treated as literal text.
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// @route   GET /api/products
exports.getProducts = asyncHandler(async (req, res) => {
  const { shop, category, search, tag, sort } = req.query

  // Fix: limit was passed straight to .limit() uncapped — a request like
  // ?limit=999999 forced the DB to return the entire collection.
  const limit = Math.min(Math.max(1, parseInt(req.query.limit, 10) || 12), 100)
  // Fix: ?page=-1 or ?page=abc made the database query fail with a 500
  const page = Math.max(1, parseInt(req.query.page, 10) || 1)

  // Fix: an invalid shop ID crashed the request instead of returning "nothing found"
  if (shop && !isValidId(shop)) {
    return res.status(200).json({ success: true, total: 0, page, pages: 0, products: [] })
  }

  const query = { isActive: true }

  if (shop) query.shop = shop
  if (category) query.category = category
  if (tag) query.tag = tag

  if (search) {
    const safeSearch = escapeRegex(String(search).slice(0, 100))
    query.$or = [
      { name: { $regex: safeSearch, $options: 'i' } },
      { description: { $regex: safeSearch, $options: 'i' } },
    ]
  }

  let sortObj = { createdAt: -1 }
  if (sort === 'price_asc') sortObj = { price: 1 }
  if (sort === 'price_desc') sortObj = { price: -1 }
  if (sort === 'rating') sortObj = { rating: -1 }
  if (sort === 'popular') sortObj = { numReviews: -1 }

  const total = await Product.countDocuments(query)
  const products = await Product.find(query)
    .populate('shop', 'name category')
    .sort(sortObj)
    .skip((page - 1) * limit)
    .limit(limit)

  res.status(200).json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit),
    products,
  })
})

// @route   GET /api/products/:id
exports.getProduct = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(404).json({ success: false, message: 'Product not found' })
  }
  const product = await Product.findById(req.params.id)
    .populate('shop', 'name category location rating')
    .populate('reviews.user', 'name avatar')

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' })
  }

  res.status(200).json({ success: true, product })
})

// @route   POST /api/products
exports.createProduct = asyncHandler(async (req, res) => {
  if (!isValidId(req.body.shop)) {
    return res.status(400).json({ success: false, message: 'Choose a valid shop for this product' })
  }
  const shop = await Shop.findById(req.body.shop)

  if (!shop) {
    return res.status(404).json({ success: false, message: 'Shop not found' })
  }

  if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' })
  }

  const fields = pickEditableFields(req.body)
  const numberError = validateProductNumbers(fields)
  if (numberError) {
    return res.status(400).json({ success: false, message: numberError })
  }

  const product = await Product.create({
    ...fields,
    shop: shop._id, // from the verified shop lookup above, never trusted raw from the body
  })
  res.status(201).json({ success: true, product })
})

// @route   PUT /api/products/:id
exports.updateProduct = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(404).json({ success: false, message: 'Product not found' })
  }
  let product = await Product.findById(req.params.id).populate('shop')

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' })
  }

  // Fix: if the shop was deleted, product.shop is null and this crashed with a 500
  if (product.shop?.owner?.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' })
  }

  const fields = pickEditableFields(req.body) // shop/rating/numReviews/reviews/isActive can never be touched here
  const numberError = validateProductNumbers(fields)
  if (numberError) {
    return res.status(400).json({ success: false, message: numberError })
  }

  product = await Product.findByIdAndUpdate(
    req.params.id,
    fields,
    { new: true, runValidators: true }
  )

  res.status(200).json({ success: true, product })
})

// @route   DELETE /api/products/:id
exports.deleteProduct = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(404).json({ success: false, message: 'Product not found' })
  }
  const product = await Product.findById(req.params.id).populate('shop')

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' })
  }

  if (product.shop?.owner?.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' })
  }

  await product.deleteOne()
  res.status(200).json({ success: true, message: 'Product deleted' })
})

// @route   POST /api/products/:id/review
exports.addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body

  // Fix: Number(rating) on a missing/non-numeric value becomes NaN.
  // NaN pushed into the reviews array and averaged made product.rating
  // permanently NaN for every future visitor — and Mongoose's min/max
  // validators don't actually catch NaN (NaN < 1 and NaN > 5 are both
  // false, so it silently passes schema validation). Validating here,
  // before touching the product, closes that gap explicitly.
  const numericRating = Number(rating)
  if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ success: false, message: 'Rating must be a number between 1 and 5' })
  }
  if (!comment || typeof comment !== 'string' || !comment.trim()) {
    return res.status(400).json({ success: false, message: 'Comment is required' })
  }

  if (!isValidId(req.params.id)) {
    return res.status(404).json({ success: false, message: 'Product not found' })
  }
  const product = await Product.findById(req.params.id).populate('shop', 'owner')

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' })
  }

  // Fix: sellers could review (and boost the rating of) their own products
  if (product.shop?.owner?.toString() === req.user.id) {
    return res.status(403).json({ success: false, message: "You can't review your own product" })
  }

  // Fix: anyone with an account could post a review without buying, which
  // makes fake reviews easy. Only customers whose order with this product
  // has been delivered can review it.
  const hasDeliveredOrder = await Order.exists({
    user: req.user.id,
    orderStatus: 'delivered',
    'items.product': product._id,
  })
  if (!hasDeliveredOrder) {
    return res.status(403).json({ success: false, message: 'You can review this product after your order is delivered' })
  }

  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user.id
  )

  if (alreadyReviewed) {
    return res.status(400).json({ success: false, message: 'Already reviewed' })
  }

  const review = { user: req.user.id, name: req.user.name, rating: numericRating, comment: comment.trim() }
  product.reviews.push(review)
  product.numReviews = product.reviews.length
  // Rounded to one decimal place (4.333333 → 4.3)
  product.rating = Math.round(
    (product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length) * 10
  ) / 10

  await product.save()
  res.status(201).json({ success: true, message: 'Review added' })
})