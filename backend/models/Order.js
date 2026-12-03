const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  icon: { type: String, default: '📦' },
  size: { type: String, default: '' },
  color: { type: String, default: '' },
})

// New fields are only required on NEW orders. Older orders saved before
// these fields existed can still be updated (e.g. status changes) without
// failing validation.
const requiredOnCreate = function () { return this.isNew }

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [orderItemSchema],
  shippingAddress: {
    // New: who receives the parcel and how the courier can reach them
    fullName: { type: String, trim: true, required: requiredOnCreate },
    phone: {
      type: String,
      trim: true,
      required: requiredOnCreate,
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number'],
    },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
    country: { type: String, required: true },
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'cod', 'upi'],
    // Fix: was 'card', but card payments are not live. COD is the only
    // working method, so an order with no method set should not look paid by card.
    default: 'cod',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending',
  },
  orderStatus: {
    type: String,
    enum: ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'placed',
  },
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  shippingCost: { type: Number, default: 0 },
  total: { type: Number, required: true },
  couponCode: { type: String, default: '' },
  notes: { type: String, default: '' },
  deliveredAt: { type: Date },
}, { timestamps: true })

module.exports = mongoose.model('Order', orderSchema)