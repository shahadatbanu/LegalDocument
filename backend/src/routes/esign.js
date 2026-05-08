const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/esignController');
const { protect } = require('../middleware/auth');

router.get('/sign/:id/:token', ctrl.getSigningDocument);
router.post('/sign/:id/:token', ctrl.sign);
router.post('/decline/:id/:token', ctrl.declineToSign);
router.use(protect);
router.post('/:id/send', ctrl.sendForSignature);
router.get('/:id/audit-trail', ctrl.getAuditTrail);

module.exports = router;
