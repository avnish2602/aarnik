const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');
const Media = require('../models/Media');

exports.getStats = async (req, res) => {
  const [
    totalProducts, activeProducts, featuredProducts, lowStockProducts,
    totalOrders, pendingOrders, totalCategories,
    totalUsers, totalMedia,
    recentOrders, recentProducts,
    ordersByStatus,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ status: 'active' }),
    Product.countDocuments({ isFeatured: true }),
    Product.countDocuments({ $expr: { $and: [{ $gt: ['$stock', 0] }, { $lte: ['$stock', '$lowStockThreshold'] }] } }),
    Order.countDocuments(),
    Order.countDocuments({ status: 'pending' }),
    Category.countDocuments(),
    User.countDocuments(),
    Media.countDocuments(),
    Order.find().sort('-createdAt').limit(5).select('orderNumber customer status createdAt pricing.total type'),
    Product.find().sort('-createdAt').limit(5).populate('category', 'name').select('name price status images isFeatured'),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  // Orders over last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const orderTrend = await Order.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        products: { total: totalProducts, active: activeProducts, featured: featuredProducts, lowStock: lowStockProducts },
        orders: { total: totalOrders, pending: pendingOrders },
        categories: totalCategories,
        users: totalUsers,
        media: totalMedia,
      },
      recentOrders,
      recentProducts,
      ordersByStatus: ordersByStatus.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {}),
      orderTrend,
    },
  });
};
