const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// Public
router.get('/', ctrl.getProducts);
router.get('/featured', ctrl.getFeaturedProducts);
router.get('/slug/:slug', ctrl.getProductBySlug);
router.get('/:id', ctrl.getProduct);

// Protected (admin/editor)
router.use(protect);
router.post('/', restrictTo('admin', 'editor'), ctrl.createProduct);
router.put('/:id', restrictTo('admin', 'editor'), ctrl.updateProduct);
router.patch('/:id', restrictTo('admin', 'editor'), ctrl.updateProduct);
router.delete('/:id', restrictTo('admin'), ctrl.deleteProduct);
router.post('/bulk-update', restrictTo('admin', 'editor'), ctrl.bulkUpdateProducts);
router.post('/upload-images', upload.array('images', 10), ctrl.uploadProductImages);
router.delete('/:productId/images/:publicId', restrictTo('admin', 'editor'), ctrl.deleteProductImage);

module.exports = router;
