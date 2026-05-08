const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Booking = require('../models/Booking');

router.use(protect);
router.get('/', async (req, res, next) => {
  try {
    const query = req.user.role === 'lawyer' ? { lawyer: req.user._id } : { client: req.user._id };
    const bookings = await Booking.find(query).populate('client lawyer', 'firstName lastName email avatar').sort({ scheduledAt: -1 });
    res.json({ success: true, data: { bookings } });
  } catch (err) { next(err); }
});
router.post('/', async (req, res, next) => {
  try {
    const booking = await Booking.create({ ...req.body, client: req.user._id });
    res.status(201).json({ success: true, data: { booking } });
  } catch (err) { next(err); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('client lawyer', 'firstName lastName email avatar phone');
    if (!booking) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: { booking } });
  } catch (err) { next(err); }
});
router.put('/:id/status', async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ success: true, data: { booking } });
  } catch (err) { next(err); }
});

module.exports = router;
