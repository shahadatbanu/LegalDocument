// routes/documents.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/documentController');
const { protect, checkSubscription } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getDocuments);
router.post('/', ctrl.createDocument);
router.get('/:id', ctrl.getDocument);
router.put('/:id', ctrl.updateDocument);
router.delete('/:id', ctrl.deleteDocument);
router.get('/:id/export-pdf', ctrl.exportDocumentPDF);
router.post('/:id/share', ctrl.shareDocument);

module.exports = router;
