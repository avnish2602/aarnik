// routes/categories.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/categoryController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/', ctrl.getCategories);
router.get('/slug/:slug', ctrl.getCategoryBySlug);
router.get('/:id', ctrl.getCategory);
router.use(protect, restrictTo('admin', 'editor'));
router.post('/', ctrl.createCategory);
router.put('/:id', ctrl.updateCategory);
router.patch('/:id', ctrl.updateCategory);
router.delete('/:id', restrictTo('admin'), ctrl.deleteCategory);
router.post('/reorder', ctrl.reorderCategories);

module.exports = router;
