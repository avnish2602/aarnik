require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Settings = require('../models/Settings');
const { HomepageSection, ContentBlock, Testimonial } = require('../models/CMS');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Admin user
  const existing = await User.findOne({ email: process.env.ADMIN_EMAIL || 'admin@aarnik.com' });
  if (!existing) {
    await User.create({ name: 'Admin', email: process.env.ADMIN_EMAIL || 'admin@aarnik.com', password: process.env.ADMIN_PASSWORD || 'Admin@123456', role: 'admin' });
    console.log('✅ Admin user created');
  }

  // Categories
  const cats = await Category.insertMany([
    { name: 'Furniture', slug: 'furniture', description: 'Premium handcrafted furniture' },
    { name: 'Lighting', slug: 'lighting', description: 'Elegant lighting solutions' },
    { name: 'Decor', slug: 'decor', description: 'Home decor & accessories' },
  ], { ordered: false }).catch(() => {});

  const catMap = await Category.find();
  const furniture = catMap.find(c => c.slug === 'furniture');

  // Sub-categories
  if (furniture) {
    await Category.insertMany([
      { name: 'Sofas', slug: 'sofas', parent: furniture._id },
      { name: 'Tables', slug: 'tables', parent: furniture._id },
      { name: 'Chairs', slug: 'chairs', parent: furniture._id },
    ], { ordered: false }).catch(() => {});
  }

  // Sample products
  if (furniture) {
    await Product.insertMany([
      { name: 'Aarnik Teak Sofa', description: 'Handcrafted solid teak sofa with premium cushions.', shortDescription: 'Premium teak sofa', price: 45000, comparePrice: 55000, sku: 'ARN-SOF-001', category: furniture._id, stock: 10, status: 'active', isFeatured: true, images: [{ url: 'https://placehold.co/600x400?text=Teak+Sofa', isMain: true }] },
      { name: 'Walnut Coffee Table', description: 'Solid walnut coffee table, mid-century modern design.', shortDescription: 'Mid-century walnut table', price: 18500, sku: 'ARN-TBL-001', category: furniture._id, stock: 5, status: 'active', isFeatured: true, images: [{ url: 'https://placehold.co/600x400?text=Coffee+Table', isMain: true }] },
      { name: 'Rattan Armchair', description: 'Natural rattan armchair with memory foam cushion.', shortDescription: 'Rattan chair', price: 12000, sku: 'ARN-CHR-001', category: furniture._id, stock: 15, status: 'active', images: [{ url: 'https://placehold.co/600x400?text=Armchair', isMain: true }] },
    ], { ordered: false }).catch(() => {});
    console.log('✅ Sample products created');
  }

  // Settings
  await Promise.all([
    Settings.findOneAndUpdate({ key: 'site_name' }, { key: 'site_name', value: 'Aarnik', group: 'general', isPublic: true }, { upsert: true }),
    Settings.findOneAndUpdate({ key: 'site_tagline' }, { key: 'site_tagline', value: 'Crafted with Care', group: 'general', isPublic: true }, { upsert: true }),
    Settings.findOneAndUpdate({ key: 'contact_email' }, { key: 'contact_email', value: 'hello@aarnik.com', group: 'contact', isPublic: true }, { upsert: true }),
    Settings.findOneAndUpdate({ key: 'contact_phone' }, { key: 'contact_phone', value: '+91 98765 43210', group: 'contact', isPublic: true }, { upsert: true }),
    Settings.findOneAndUpdate({ key: 'social_instagram' }, { key: 'social_instagram', value: 'https://instagram.com/aarnik', group: 'social', isPublic: true }, { upsert: true }),
    Settings.findOneAndUpdate({ key: 'currency' }, { key: 'currency', value: 'INR', group: 'general', isPublic: true }, { upsert: true }),
  ]);
  console.log('✅ Settings seeded');

  // Homepage sections
  await HomepageSection.findOneAndUpdate({ sectionKey: 'hero' }, {
    sectionKey: 'hero', title: 'Crafted with Care', subtitle: 'Timeless Furniture for Modern Homes',
    description: 'Discover our collection of handcrafted furniture, made with sustainable materials.',
    buttonText: 'Shop Now', buttonLink: '/products', isActive: true,
  }, { upsert: true });

  // Testimonials
  await Testimonial.insertMany([
    { name: 'Priya Sharma', role: 'Interior Designer', content: 'Aarnik furniture transformed my clients living space. The quality is unmatched.', rating: 5, isFeatured: true, isActive: true },
    { name: 'Rahul Mehta', role: 'Homeowner', content: 'Absolutely love my teak sofa. Worth every rupee. Excellent craftsmanship!', rating: 5, isFeatured: true, isActive: true },
    { name: 'Anita Patel', role: 'Architect', content: 'I recommend Aarnik to all my clients. The attention to detail is extraordinary.', rating: 5, isFeatured: false, isActive: true },
  ], { ordered: false }).catch(() => {});
  console.log('✅ Testimonials seeded');

  console.log('\n🎉 Database seeded successfully!');
  console.log(`Admin login: ${process.env.ADMIN_EMAIL || 'admin@aarnik.com'} / ${process.env.ADMIN_PASSWORD || 'Admin@123456'}`);
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
