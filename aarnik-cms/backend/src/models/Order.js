const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  type: { type: String, enum: ['order', 'inquiry'], default: 'inquiry' },
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    company: String,
  },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productName: String,
    productSku: String,
    quantity: { type: Number, required: true, min: 1 },
    price: Number,
    variant: String,
  }],
  message: String,
  shippingAddress: {
    street: String, city: String, state: String, country: String, postalCode: String,
  },
  pricing: {
    subtotal: Number, shipping: Number, tax: Number, discount: Number, total: Number,
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
    default: 'pending',
  },
  paymentStatus: { type: String, enum: ['unpaid', 'paid', 'partial', 'refunded'], default: 'unpaid' },
  paymentMethod: String,
  notes: [{ text: String, author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, createdAt: { type: Date, default: Date.now } }],
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  source: { type: String, default: 'website' },
}, { timestamps: true });

orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await this.constructor.countDocuments();
    this.orderNumber = `ORD-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'customer.email': 1 });


module.exports = mongoose.model('Order', orderSchema);
