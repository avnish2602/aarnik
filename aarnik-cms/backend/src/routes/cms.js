const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/cmsController');
const { protect, restrictTo } = require('../middleware/auth');

// Public
router.get('/homepage', ctrl.getHomepageSections);
router.get('/banners', ctrl.getBanners);
router.get('/testimonials', ctrl.getTestimonials);
router.get('/blocks', ctrl.getContentBlocks);
router.get('/pages', ctrl.getPages);
router.get('/pages/:id', ctrl.getPage);

// Protected
router.use(protect, restrictTo('admin', 'editor'));
router.put('/homepage/:sectionKey', ctrl.upsertHomepageSection);
router.get('/admin/banners', ctrl.getAllBanners);
router.post('/banners', ctrl.createBanner);
router.put('/banners/:id', ctrl.updateBanner);
router.delete('/banners/:id', ctrl.deleteBanner);
router.get('/admin/testimonials', ctrl.getAllTestimonials);
router.post('/testimonials', ctrl.createTestimonial);
router.put('/testimonials/:id', ctrl.updateTestimonial);
router.delete('/testimonials/:id', ctrl.deleteTestimonial);
router.put('/blocks/:key', ctrl.upsertContentBlock);
router.post('/pages', ctrl.createPage);
router.put('/pages/:id', ctrl.updatePage);
router.delete('/pages/:id', restrictTo('admin'), ctrl.deletePage);

module.exports = router;
