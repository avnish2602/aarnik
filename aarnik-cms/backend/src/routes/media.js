// routes/media.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/mediaController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.use(protect);
router.get('/', ctrl.getMedia);
router.post('/upload', upload.array('files', 20), ctrl.uploadMedia);
router.patch('/:id', ctrl.updateMedia);
router.delete('/bulk', ctrl.bulkDeleteMedia);
router.delete('/:id', ctrl.deleteMedia);

module.exports = router;
