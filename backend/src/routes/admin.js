const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/dashboard', ctrl.getDashboardStats);
router.get('/users', ctrl.getAllUsers);
router.put('/users/:id/block', ctrl.blockUser);
router.put('/lawyers/:id/verify', ctrl.verifyLawyer);
router.get('/revenue', ctrl.getRevenue);
router.get('/health', ctrl.getSystemHealth);

module.exports = router;
