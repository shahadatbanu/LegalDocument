const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

router.use(protect);
router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const { uploadToS3 } = require('../services/storageService');
    const key = `documents/${req.user._id}/${Date.now()}-${req.file.originalname}`;
    const url = await uploadToS3(req.file.buffer, key, req.file.mimetype);
    res.json({ success: true, data: { url, key, name: req.file.originalname, size: req.file.size } });
  } catch (err) { next(err); }
});

module.exports = router;
