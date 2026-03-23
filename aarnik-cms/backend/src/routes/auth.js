// routes/auth.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/authController');
const { protect, restrictTo } = require('../middleware/auth');

router.post('/login', ctrl.login);
router.post('/refresh-token', ctrl.refreshToken);
router.use(protect);
router.post('/logout', ctrl.logout);
router.get('/me', ctrl.getMe);
router.patch('/me', ctrl.updateMe);
router.patch('/change-password', ctrl.changePassword);
// Admin only
router.use(restrictTo('admin'));
router.get('/users', ctrl.getUsers);
router.post('/users', ctrl.createUser);
router.patch('/users/:id', ctrl.updateUser);
router.delete('/users/:id', ctrl.deleteUser);

module.exports = router;
