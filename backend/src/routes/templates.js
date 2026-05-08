const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth');
const Template = require('../models/Template');

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };
    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };
    const userPlan = req.user?.subscription?.plan || 'free';
    const planOrder = { free: 0, basic: 1, pro: 2, enterprise: 3 };
    const accessiblePlans = Object.keys(planOrder).filter(p => planOrder[p] <= planOrder[userPlan]);
    query.requiredPlan = { $in: accessiblePlans };
    const total = await Template.countDocuments(query);
    const templates = await Template.find(query).sort({ isFeatured: -1, usageCount: -1 }).skip((page-1)*limit).limit(parseInt(limit)).select('-content -fields');
    res.json({ success: true, data: { templates, total } });
  } catch (err) { next(err); }
});
router.get('/:id', protect, async (req, res, next) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, data: { template } });
  } catch (err) { next(err); }
});

module.exports = router;
