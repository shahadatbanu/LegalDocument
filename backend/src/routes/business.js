const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Business = require('../models/Business');

router.use(protect);
router.get('/', async (req, res, next) => {
  try {
    const businesses = await Business.find({ owner: req.user._id });
    res.json({ success: true, data: { businesses } });
  } catch (err) { next(err); }
});
router.post('/', async (req, res, next) => {
  try {
    const business = await Business.create({ ...req.body, owner: req.user._id });
    res.status(201).json({ success: true, data: { business } });
  } catch (err) { next(err); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const business = await Business.findOne({ _id: req.params.id, owner: req.user._id });
    if (!business) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: { business } });
  } catch (err) { next(err); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const business = await Business.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, req.body, { new: true });
    res.json({ success: true, data: { business } });
  } catch (err) { next(err); }
});

module.exports = router;
