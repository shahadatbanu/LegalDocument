const User = require('../models/User');
const Lawyer = require('../models/Lawyer');
const Document = require('../models/Document');
const Booking = require('../models/Booking');
const { Payment } = require('../models/Payment');
const Business = require('../models/Business');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalLawyers, totalDocuments, totalBookings] = await Promise.all([
      User.countDocuments({ role: 'client' }),
      User.countDocuments({ role: 'lawyer' }),
      Document.countDocuments(),
      Booking.countDocuments()
    ]);

    const revenue = await Payment.aggregate([{ $match: { status: 'succeeded' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]);
    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'succeeded', createdAt: { $gte: new Date(new Date().setDate(1)) } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).select('firstName lastName email role createdAt');
    const pendingLawyers = await Lawyer.find({ licenseVerified: false }).populate('user', 'firstName lastName email').limit(10);

    const userGrowth = await User.aggregate([
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }, { $limit: 12 }
    ]);

    res.json({
      success: true, data: {
        stats: { totalUsers, totalLawyers, totalDocuments, totalBookings, totalRevenue: revenue[0]?.total || 0, monthlyRevenue: monthlyRevenue[0]?.total || 0 },
        recentUsers, pendingLawyers, userGrowth
      }
    });
  } catch (err) { next(err); }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20, search, status } = req.query;
    const query = {};
    if (role) query.role = role;
    if (status === 'blocked') query.isBlocked = true;
    if (status === 'active') query.isBlocked = false;
    if (search) query.$or = [{ firstName: { $regex: search, $options: 'i' } }, { lastName: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];

    const total = await User.countDocuments(query);
    const users = await User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    res.json({ success: true, data: { users, total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.blockUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: req.body.blocked }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: `User ${req.body.blocked ? 'blocked' : 'unblocked'}`, data: { user } });
  } catch (err) { next(err); }
};

exports.verifyLawyer = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findByIdAndUpdate(req.params.id, { licenseVerified: req.body.verified }, { new: true }).populate('user', 'firstName lastName email');
    if (!lawyer) return res.status(404).json({ success: false, message: 'Lawyer not found' });

    const { sendEmail } = require('../services/emailService');
    await sendEmail({
      to: lawyer.user.email,
      subject: req.body.verified ? 'Your Lexova lawyer profile has been approved!' : 'Lexova lawyer profile verification update',
      template: req.body.verified ? 'lawyerApproved' : 'lawyerRejected',
      data: { name: lawyer.user.firstName, reason: req.body.reason }
    });

    res.json({ success: true, data: { lawyer } });
  } catch (err) { next(err); }
};

exports.getRevenue = async (req, res, next) => {
  try {
    const { period = 'monthly' } = req.query;
    const groupBy = period === 'daily' ? { day: { $dayOfMonth: '$createdAt' }, month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }
      : period === 'weekly' ? { week: { $week: '$createdAt' }, year: { $year: '$createdAt' } }
        : { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } };

    const revenue = await Payment.aggregate([
      { $match: { status: 'succeeded' } },
      { $group: { _id: groupBy, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({ success: true, data: { revenue } });
  } catch (err) { next(err); }
};

exports.manageTemplate = async (req, res, next) => {
  try {
    const Template = require('../models/Template');
    const { action } = req.body;
    if (action === 'create') {
      const template = await Template.create({ ...req.body, createdBy: req.user._id });
      return res.status(201).json({ success: true, data: { template } });
    } else if (action === 'update') {
      const template = await Template.findByIdAndUpdate(req.params.id, req.body, { new: true });
      return res.json({ success: true, data: { template } });
    } else if (action === 'delete') {
      await Template.findByIdAndDelete(req.params.id);
      return res.json({ success: true, message: 'Template deleted' });
    }
    res.status(400).json({ success: false, message: 'Invalid action' });
  } catch (err) { next(err); }
};

exports.getSystemHealth = async (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    success: true, data: {
      status: 'healthy', dbStatus: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      uptime: process.uptime(), memoryUsage: process.memoryUsage(), timestamp: new Date()
    }
  });
};
