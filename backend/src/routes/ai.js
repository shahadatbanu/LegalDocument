const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/chat', ctrl.chat);
router.post('/analyze', ctrl.analyzeDocument);
router.post('/suggest-documents', ctrl.suggestDocuments);
router.get('/legal-info', ctrl.getLegalInfo);

module.exports = router;
