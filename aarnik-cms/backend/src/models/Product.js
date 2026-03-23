const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 200 },
  slug: { type: String, unique: true },
  description: { type: String, required: [true, 'Description is required'] },
  shortDescription: { type: String, maxlength: 500 },
  sku: { type: String, unique: true, sparse: true, uppercase: true, trim: true },
  price: { type: Number, required: [true, 'Price is required'], min: 0 },
  comparePrice: { type: Number, min: 0 },
  costPrice: { type: Number, min: 0 },
  currency: { type: String, default: 'INR' },
  images: [{
    url: { type: String, required: true },
    publicId: String,
    alt: String,
    isMain: { type: Boolean, default: false },
  }],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  subcategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  tags: [{ type: String, trim: true }],
  stock: { type: Number, default: 0, min: 0 },
  lowStockThreshold: { type: Number, default: 5 },
  trackInventory: { type: Boolean, default: true },
  weight: Number,
  dimensions: { length: Number, width: Number, height: Number, unit: { type: String, default: 'cm' } },
  attributes: [{ name: String, value: String }],
  variants: [{
    name: String,
    options: [{ value: String, priceModifier: { type: Number, default: 0 }, stock: { type: Number, default: 0 } }],
  }],
  status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft' },
  isFeatured: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  rating: { average: { type: Number, default: 0, min: 0, max: 5 }, count: { type: Number, default: 0 } },
  seo: { metaTitle: String, metaDescription: String, metaKeywords: [String] },
  publishedAt: Date,
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

productSchema.virtual('isInStock').get(function () {
  return !this.trackInventory || this.stock > 0;
});

productSchema.virtual('isLowStock').get(function () {
  return this.trackInventory && this.stock > 0 && this.stock <= this.lowStockThreshold;
});

productSchema.virtual('discountPercentage').get(function () {
  if (this.comparePrice && this.comparePrice > this.price) {
    return Math.round(((this.comparePrice - this.price) / this.comparePrice) * 100);
  }
  return 0;
});

productSchema.pre('save', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Date.now();
  }
  if (this.status === 'active' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ isFeatured: 1, status: 1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
