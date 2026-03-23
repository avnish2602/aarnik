const mongoose = require('mongoose');
const slugify = require('slugify');

// Homepage sections
const homepageSectionSchema = new mongoose.Schema({
  sectionKey: { type: String, required: true, unique: true },
  title: String,
  subtitle: String,
  description: String,
  buttonText: String,
  buttonLink: String,
  image: String,
  backgroundImage: String,
  isActive: { type: Boolean, default: true },
  items: [mongoose.Schema.Types.Mixed],
  settings: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

// Static pages
const pageSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true },
  content: { type: String },
  excerpt: String,
  metaTitle: String,
  metaDescription: String,
  isPublished: { type: Boolean, default: false },
  template: { type: String, default: 'default' },
}, { timestamps: true });

pageSchema.pre('save', function (next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

// Content blocks
const contentBlockSchema = new mongoose.Schema({
  name: { type: String, required: true },
  key: { type: String, required: true, unique: true },
  type: { type: String, enum: ['text', 'html', 'image', 'json', 'banner', 'testimonial'], default: 'text' },
  value: mongoose.Schema.Types.Mixed,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Banners
const bannerSchema = new mongoose.Schema({
  title: String,
  subtitle: String,
  image: { type: String, required: true },
  mobileImage: String,
  link: String,
  buttonText: String,
  position: { type: String, enum: ['hero', 'top', 'middle', 'bottom', 'sidebar'], default: 'hero' },
  isActive: { type: Boolean, default: true },
  startDate: Date,
  endDate: Date,
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

// Testimonials
const testimonialSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: String,
  company: String,
  content: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  avatar: String,
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = {
  HomepageSection: mongoose.model('HomepageSection', homepageSectionSchema),
  Page: mongoose.model('Page', pageSchema),
  ContentBlock: mongoose.model('ContentBlock', contentBlockSchema),
  Banner: mongoose.model('Banner', bannerSchema),
  Testimonial: mongoose.model('Testimonial', testimonialSchema),
};
