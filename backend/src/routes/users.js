const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

router.use(protect);
router.get('/subscription', async (req, res) => {
  res.json({ success: true, data: { subscription: req.user.subscription } });
});
router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('firstName lastName avatar role');
    res.json({ success: true, data: { user } });
  } catch (err) { next(err); }
});

module.exports = router;
