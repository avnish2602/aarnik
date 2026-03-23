const Order = require('../models/Order');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');

exports.getOrders = async (req, res) => {
  const features = new APIFeatures(
    Order.find().populate('items.product', 'name sku images').populate('assignedTo', 'name email'),
    req.query
  ).filter().search(['orderNumber', 'customer.name', 'customer.email']).sort().paginate();

  const [data, total] = await Promise.all([features.query, Order.countDocuments()]);

  res.json({ success: true, count: data.length, total, page: features.page, pages: Math.ceil(total / features.limit), data });
};

exports.getOrder = async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('items.product', 'name sku images price')
    .populate('assignedTo', 'name email')
    .populate('notes.author', 'name');
  if (!order) throw new AppError('Order not found', 404);
  res.json({ success: true, data: order });
};

exports.createOrder = async (req, res) => {
  const order = await Order.create(req.body);
  res.status(201).json({ success: true, data: order });
};

// Public: submit inquiry from frontend
exports.submitInquiry = async (req, res) => {
  const inquiry = await Order.create({ ...req.body, type: 'inquiry', status: 'pending' });
  res.status(201).json({ success: true, message: 'Inquiry submitted successfully', data: { orderNumber: inquiry.orderNumber } });
};

exports.updateOrderStatus = async (req, res) => {
  const { status, paymentStatus } = req.body;
  const update = {};
  if (status) update.status = status;
  if (paymentStatus) update.paymentStatus = paymentStatus;

  const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!order) throw new AppError('Order not found', 404);
  res.json({ success: true, data: order });
};

exports.addNote = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  order.notes.push({ text: req.body.text, author: req.user.id });
  await order.save();
  res.json({ success: true, data: order });
};

exports.assignOrder = async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, { assignedTo: req.body.userId }, { new: true });
  if (!order) throw new AppError('Order not found', 404);
  res.json({ success: true, data: order });
};

exports.getOrderStats = async (req, res) => {
  const stats = await Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$pricing.total' } } },
  ]);
  res.json({ success: true, data: stats });
};
