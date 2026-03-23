const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

exports.getCategories = async (req, res) => {
  const { tree, parentOnly } = req.query;

  let query = Category.find();
  if (parentOnly === 'true') query = query.where('parent').equals(null);

  const categories = await query.sort('sortOrder name').populate('productCount');

  if (tree === 'true') {
    const roots = categories.filter(c => !c.parent);
    const buildTree = (nodes) => nodes.map(node => ({
      ...node.toObject(),
      children: categories.filter(c => c.parent?.toString() === node._id.toString()).map(child => child.toObject()),
    }));
    return res.json({ success: true, data: buildTree(roots) });
  }

  res.json({ success: true, count: categories.length, data: categories });
};

exports.getCategory = async (req, res) => {
  const category = await Category.findById(req.params.id).populate('children');
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, data: category });
};

exports.getCategoryBySlug = async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug }).populate('children');
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, data: category });
};

exports.createCategory = async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, data: category });
};

exports.updateCategory = async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, data: category });
};

exports.deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);

  const childCount = await Category.countDocuments({ parent: req.params.id });
  if (childCount > 0) throw new AppError('Cannot delete category with subcategories. Delete subcategories first.', 400);

  const productCount = await Product.countDocuments({ category: req.params.id });
  if (productCount > 0) throw new AppError(`Cannot delete category with ${productCount} products assigned to it.`, 400);

  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted successfully' });
};

exports.reorderCategories = async (req, res) => {
  const { orders } = req.body; // [{id, sortOrder}]
  await Promise.all(orders.map(({ id, sortOrder }) => Category.findByIdAndUpdate(id, { sortOrder })));
  res.json({ success: true, message: 'Categories reordered' });
};
