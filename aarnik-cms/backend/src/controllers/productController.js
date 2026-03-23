const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const { cloudinary, useCloudinary } = require('../config/cloudinary');

exports.getProducts = async (req, res) => {
  const features = new APIFeatures(Product.find().populate('category', 'name slug'), req.query)
    .filter()
    .search(['name', 'sku', 'description'])
    .sort()
    .limitFields()
    .paginate();

  const [data, total] = await Promise.all([
    features.query,
    Product.countDocuments(),
  ]);

  res.json({
    success: true,
    count: data.length,
    total,
    page: features.page,
    pages: Math.ceil(total / features.limit),
    data,
  });
};

exports.getProduct = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category subcategory', 'name slug');
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, data: product });
};

exports.getProductBySlug = async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate('category subcategory', 'name slug');
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, data: product });
};

exports.createProduct = async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, data: product });
};

exports.updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, data: product });
};

exports.deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  // Delete images from cloudinary
  if (useCloudinary && product.images?.length) {
    await Promise.all(product.images.filter(img => img.publicId).map(img => cloudinary.uploader.destroy(img.publicId)));
  }

  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted successfully' });
};

exports.uploadProductImages = async (req, res) => {
  if (!req.files?.length) throw new AppError('Please upload at least one image', 400);

  const images = req.files.map((file, index) => ({
    url: useCloudinary ? file.path : `/uploads/${file.filename}`,
    publicId: file.filename || file.public_id,
    alt: req.body.alt || '',
    isMain: index === 0,
  }));

  res.status(201).json({ success: true, data: images });
};

exports.deleteProductImage = async (req, res) => {
  const { productId, publicId } = req.params;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  if (useCloudinary) await cloudinary.uploader.destroy(publicId);

  product.images = product.images.filter(img => img.publicId !== publicId);
  await product.save();

  res.json({ success: true, message: 'Image deleted' });
};

exports.bulkUpdateProducts = async (req, res) => {
  const { ids, update } = req.body;
  const result = await Product.updateMany({ _id: { $in: ids } }, update);
  res.json({ success: true, modified: result.modifiedCount });
};

exports.getFeaturedProducts = async (req, res) => {
  const products = await Product.find({ isFeatured: true, status: 'active' })
    .populate('category', 'name slug')
    .limit(parseInt(req.query.limit) || 8);
  res.json({ success: true, data: products });
};
