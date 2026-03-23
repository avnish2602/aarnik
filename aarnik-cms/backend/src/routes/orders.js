const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/auth');

// Public: submit inquiry
router.post('/inquiry', ctrl.submitInquiry);

// Protected
router.use(protect);
router.get('/', ctrl.getOrders);
router.get('/stats', ctrl.getOrderStats);
router.get('/:id', ctrl.getOrder);
router.post('/', restrictTo('admin', 'editor'), ctrl.createOrder);
router.patch('/:id/status', restrictTo('admin', 'editor'), ctrl.updateOrderStatus);
router.post('/:id/notes', ctrl.addNote);
router.patch('/:id/assign', restrictTo('admin'), ctrl.assignOrder);

module.exports = router;
