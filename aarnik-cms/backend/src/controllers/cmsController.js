const { HomepageSection, Page, ContentBlock, Banner, Testimonial } = require('../models/CMS');
const AppError = require('../utils/AppError');

// ─── Homepage Sections ────────────────────────────────────────
exports.getHomepageSections = async (req, res) => {
  const sections = await HomepageSection.find({ isActive: true });
  const map = sections.reduce((acc, s) => { acc[s.sectionKey] = s; return acc; }, {});
  res.json({ success: true, data: map });
};

exports.upsertHomepageSection = async (req, res) => {
  const { sectionKey } = req.params;
  const section = await HomepageSection.findOneAndUpdate({ sectionKey }, { ...req.body, sectionKey }, { upsert: true, new: true });
  res.json({ success: true, data: section });
};

// ─── Pages ────────────────────────────────────────────────────
exports.getPages = async (req, res) => {
  const pages = await Page.find().sort('title').select('-content');
  res.json({ success: true, data: pages });
};

exports.getPage = async (req, res) => {
  const page = req.params.id.length === 24
    ? await Page.findById(req.params.id)
    : await Page.findOne({ slug: req.params.id });
  if (!page) throw new AppError('Page not found', 404);
  res.json({ success: true, data: page });
};

exports.createPage = async (req, res) => {
  const page = await Page.create(req.body);
  res.status(201).json({ success: true, data: page });
};

exports.updatePage = async (req, res) => {
  const page = await Page.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!page) throw new AppError('Page not found', 404);
  res.json({ success: true, data: page });
};

exports.deletePage = async (req, res) => {
  const page = await Page.findByIdAndDelete(req.params.id);
  if (!page) throw new AppError('Page not found', 404);
  res.json({ success: true, message: 'Page deleted' });
};

// ─── Content Blocks ───────────────────────────────────────────
exports.getContentBlocks = async (req, res) => {
  const blocks = await ContentBlock.find({ isActive: true });
  res.json({ success: true, data: blocks });
};

exports.upsertContentBlock = async (req, res) => {
  const block = await ContentBlock.findOneAndUpdate({ key: req.params.key }, req.body, { upsert: true, new: true });
  res.json({ success: true, data: block });
};

// ─── Banners ──────────────────────────────────────────────────
exports.getBanners = async (req, res) => {
  const query = { isActive: true };
  if (req.query.position) query.position = req.query.position;
  const now = new Date();
  const banners = await Banner.find({
    ...query,
    $or: [{ startDate: null }, { startDate: { $lte: now } }],
    $or: [{ endDate: null }, { endDate: { $gte: now } }],
  }).sort('sortOrder');
  res.json({ success: true, data: banners });
};

exports.getAllBanners = async (req, res) => {
  const banners = await Banner.find().sort('-createdAt');
  res.json({ success: true, data: banners });
};

exports.createBanner = async (req, res) => {
  const banner = await Banner.create(req.body);
  res.status(201).json({ success: true, data: banner });
};

exports.updateBanner = async (req, res) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!banner) throw new AppError('Banner not found', 404);
  res.json({ success: true, data: banner });
};

exports.deleteBanner = async (req, res) => {
  await Banner.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Banner deleted' });
};

// ─── Testimonials ─────────────────────────────────────────────
exports.getTestimonials = async (req, res) => {
  const testimonials = await Testimonial.find({ isActive: true }).sort('-isFeatured -createdAt');
  res.json({ success: true, data: testimonials });
};

exports.getAllTestimonials = async (req, res) => {
  const testimonials = await Testimonial.find().sort('-createdAt');
  res.json({ success: true, data: testimonials });
};

exports.createTestimonial = async (req, res) => {
  const testimonial = await Testimonial.create(req.body);
  res.status(201).json({ success: true, data: testimonial });
};

exports.updateTestimonial = async (req, res) => {
  const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!testimonial) throw new AppError('Testimonial not found', 404);
  res.json({ success: true, data: testimonial });
};

exports.deleteTestimonial = async (req, res) => {
  await Testimonial.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Testimonial deleted' });
};
