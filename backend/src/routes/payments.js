const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

// Public
router.get('/plans',    ctrl.getSubscriptionPlans);
router.post('/webhook', ctrl.handleWebhook);          // no-op in local mode

// Authenticated
router.use(protect);
router.post('/subscribe',       ctrl.createSubscription);
router.post('/cancel',          ctrl.cancelSubscription);
router.post('/payment-intent',  ctrl.createPaymentIntent);
router.get('/history',          ctrl.getPaymentHistory);

// Admin only
router.get('/revenue', authorize('admin'), ctrl.getRevenueSummary);

module.exports = router;
