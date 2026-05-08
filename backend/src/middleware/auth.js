const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return res.status(401).json({ success: false, message: 'Not authorized to access this route' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ success: false, message: 'User not found' });
    if (!user.isActive || user.isBlocked) return res.status(403).json({ success: false, message: 'Account suspended' });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token is not valid' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: `Role '${req.user.role}' is not authorized` });
  }
  next();
};

const checkSubscription = (requiredPlan) => async (req, res, next) => {
  const planOrder = { free: 0, basic: 1, pro: 2, enterprise: 3 };
  const userPlan = req.user.subscription?.plan || 'free';
  const userPlanLevel = planOrder[userPlan] ?? 0;
  const requiredLevel = planOrder[requiredPlan] ?? 0;

  if (req.user.subscription?.status !== 'active' && userPlan !== 'free') {
    return res.status(403).json({ success: false, message: 'Your subscription is inactive', code: 'SUBSCRIPTION_INACTIVE' });
  }
  if (userPlanLevel < requiredLevel) {
    return res.status(403).json({
      success: false,
      message: `This feature requires ${requiredPlan} plan or higher`,
      code: 'UPGRADE_REQUIRED',
      requiredPlan
    });
  }
  next();
};

const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    }
  } catch (e) { /* ignore */ }
  next();
};

module.exports = { protect, authorize, checkSubscription, optionalAuth };
