const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/settingsController');
const { protect, restrictTo } = require('../middleware/auth');

router.get('/public', ctrl.getPublicSettings);
router.use(protect, restrictTo('admin'));
router.get('/', ctrl.getAllSettings);
router.put('/', ctrl.updateSettings);
router.get('/:key', ctrl.getSetting);
router.delete('/:key', ctrl.deleteSetting);

module.exports = router;
