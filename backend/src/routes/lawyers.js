const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/lawyerController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', ctrl.getLawyers);
router.get('/search', ctrl.searchLawyers);
router.get('/:id', ctrl.getLawyer);
router.get('/:id/availability', ctrl.getLawyerAvailability);
router.post('/profile', protect, authorize('lawyer', 'admin'), ctrl.createLawyerProfile);
router.put('/profile', protect, authorize('lawyer', 'admin'), ctrl.updateLawyerProfile);

module.exports = router;
