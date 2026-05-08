/**
 * PAYMENT CONTROLLER — No Stripe, no external gateway.
 * Works 100% with local database only.
 */
const User = require('../models/User');
const { Payment } = require('../models/Payment');
const crypto = require('crypto');

const PLANS = {
  free:       { name: 'Free',       price: 0,      limits: { documents: 3,  signatures: 3,  aiQueries: 10,  storage: 100,    consultations: 0  } },
  basic:      { name: 'Basic',      price: 19.99,  limits: { documents: 25, signatures: 10, aiQueries: 100, storage: 5120,   consultations: 1  } },
  pro:        { name: 'Pro',        price: 49.99,  limits: { documents: -1, signatures: -1, aiQueries: -1,  storage: 51200,  consultations: 5  } },
  enterprise: { name: 'Enterprise', price: 149.99, limits: { documents: -1, signatures: -1, aiQueries: -1,  storage: 512000, consultations: -1 } },
};

exports.getSubscriptionPlans = (req, res) => {
  const plans = Object.entries(PLANS).map(([slug, p]) => ({
    slug, name: p.name, price: { monthly: p.price, annual: p.price > 0 ? p.price * 10 : 0 },
    limits: p.limits, popular: slug === 'pro',
    features: {
      free:       ['3 documents/month','5 templates','100MB storage','10 AI queries/day','3 e-signatures','Email support'],
      basic:      ['25 documents/month','All templates','5GB storage','100 AI queries/day','10 e-signatures','1 lawyer consultation','Priority support'],
      pro:        ['Unlimited documents','All templates','50GB storage','Unlimited AI','Unlimited e-signatures','5 consultations/month','Business registration','Team sharing'],
      enterprise: ['Everything in Pro','Unlimited consultations','500GB storage','Custom templates','Dedicated support','SLA guarantee','White-label'],
    }[slug],
  }));
  res.json({ success: true, data: { plans } });
};

exports.createSubscription = async (req, res, next) => {
  try {
    const { plan, billingPeriod = 'monthly' } = req.body;
    if (!PLANS[plan] || plan === 'free') return res.status(400).json({ success: false, message: 'Invalid plan' });
    const planInfo = PLANS[plan];
    const price = billingPeriod === 'annual' ? planInfo.price * 10 : planInfo.price;
    const now = new Date();
    const periodEnd = new Date(now);
    billingPeriod === 'annual' ? periodEnd.setFullYear(periodEnd.getFullYear() + 1) : periodEnd.setMonth(periodEnd.getMonth() + 1);
    const subscriptionRef = 'SUB-' + crypto.randomBytes(8).toString('hex').toUpperCase();

    await User.findByIdAndUpdate(req.user._id, {
      'subscription.plan': plan, 'subscription.status': 'active',
      'subscription.billingPeriod': billingPeriod, 'subscription.localSubscriptionId': subscriptionRef,
      'subscription.currentPeriodStart': now, 'subscription.currentPeriodEnd': periodEnd,
      'subscription.cancelAtPeriodEnd': false,
    });

    await Payment.create({
      user: req.user._id, type: 'subscription', amount: Math.round(price * 100),
      currency: 'usd', status: 'succeeded',
      description: `${planInfo.name} plan — ${billingPeriod}`, paidAt: now,
      metadata: { plan, billingPeriod, subscriptionRef },
    });

    res.json({ success: true, message: `Subscribed to ${planInfo.name}`, data: { plan, billingPeriod, subscriptionRef, price, periodEnd, limits: planInfo.limits } });
  } catch (err) { next(err); }
};

exports.cancelSubscription = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.subscription?.plan || user.subscription.plan === 'free')
      return res.status(400).json({ success: false, message: 'No active subscription' });
    await User.findByIdAndUpdate(req.user._id, { 'subscription.cancelAtPeriodEnd': true });
    res.json({ success: true, message: 'Subscription will cancel at period end', data: { periodEnd: user.subscription.currentPeriodEnd } });
  } catch (err) { next(err); }
};

exports.createPaymentIntent = async (req, res, next) => {
  try {
    const { amount, description, bookingId } = req.body;
    const paymentRef = 'PAY-' + crypto.randomBytes(8).toString('hex').toUpperCase();
    const payment = await Payment.create({
      user: req.user._id, type: 'consultation', amount: Math.round(amount * 100),
      currency: 'usd', status: 'succeeded', description,
      metadata: { bookingId, paymentRef }, paidAt: new Date(),
    });
    res.json({ success: true, message: 'Payment recorded', data: { paymentRef, paymentId: payment._id, amount, status: 'succeeded' } });
  } catch (err) { next(err); }
};

exports.getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await Payment.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, data: { payments } });
  } catch (err) { next(err); }
};

exports.handleWebhook = (req, res) => res.json({ received: true, mode: 'local-no-gateway' });
exports.getRevenueSummary = async (req, res, next) => {
  try {
    const revenue = await Payment.aggregate([
      { $match: { status: 'succeeded' } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
    res.json({ success: true, data: { revenue } });
  } catch (err) { next(err); }
};
