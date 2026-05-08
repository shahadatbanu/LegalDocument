const Lawyer = require('../models/Lawyer');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

exports.getLawyers = async (req, res, next) => {
  try {
    const { specialization, state, minRate, maxRate, rating, available, page = 1, limit = 12, sort = 'rating', search } = req.query;

    const query = { licenseVerified: true };
    if (specialization) query.specializations = specialization;
    if (state) query.barState = state;
    if (minRate || maxRate) query.hourlyRate = {};
    if (minRate) query.hourlyRate.$gte = parseFloat(minRate);
    if (maxRate) query.hourlyRate.$lte = parseFloat(maxRate);
    if (rating) query.rating = { $gte: parseFloat(rating) };
    if (available === 'true') query.isAvailable = true;

    const sortMap = { rating: { rating: -1 }, price_asc: { hourlyRate: 1 }, price_desc: { hourlyRate: -1 }, experience: { completedCases: -1 } };
    const sortObj = sortMap[sort] || { rating: -1 };

    let lawyerQuery = Lawyer.find(query).populate({
      path: 'user',
      select: 'firstName lastName email avatar',
      match: search ? { $or: [{ firstName: { $regex: search, $options: 'i' } }, { lastName: { $regex: search, $options: 'i' } }] } : {}
    }).sort(sortObj);

    const total = await Lawyer.countDocuments(query);
    const lawyers = await lawyerQuery.skip((page - 1) * limit).limit(parseInt(limit));
    const filtered = lawyers.filter(l => l.user);

    res.json({ success: true, data: { lawyers: filtered, total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.getLawyer = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id).populate('user', 'firstName lastName email avatar createdAt');
    if (!lawyer) return res.status(404).json({ success: false, message: 'Lawyer not found' });
    res.json({ success: true, data: { lawyer } });
  } catch (err) { next(err); }
};

exports.createLawyerProfile = async (req, res, next) => {
  try {
    const existing = await Lawyer.findOne({ user: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: 'Lawyer profile already exists' });

    const { barNumber, barState, specializations, biography, hourlyRate, consultationFee, education, languages } = req.body;
    const lawyer = await Lawyer.create({ user: req.user._id, barNumber, barState, specializations, biography, hourlyRate, consultationFee, education, languages });
    await User.findByIdAndUpdate(req.user._id, { role: 'lawyer' });

    res.status(201).json({ success: true, data: { lawyer } });
  } catch (err) { next(err); }
};

exports.updateLawyerProfile = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findOne({ user: req.user._id });
    if (!lawyer) return res.status(404).json({ success: false, message: 'Lawyer profile not found' });

    const updates = req.body;
    Object.assign(lawyer, updates);
    await lawyer.save();
    res.json({ success: true, data: { lawyer } });
  } catch (err) { next(err); }
};

exports.getLawyerAvailability = async (req, res, next) => {
  try {
    const lawyer = await Lawyer.findById(req.params.id).select('availability');
    if (!lawyer) return res.status(404).json({ success: false, message: 'Lawyer not found' });

    const { date } = req.query;
    if (!date) return res.json({ success: true, data: { availability: lawyer.availability } });

    // Get booked slots for the day
    const dayStart = new Date(date);
    const dayEnd = new Date(date);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const bookings = await Booking.find({ lawyer: lawyer.user, scheduledAt: { $gte: dayStart, $lt: dayEnd }, status: { $in: ['confirmed', 'pending', 'in-progress'] } }).select('scheduledAt duration');

    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'lowercase' });
    const dayAvailability = lawyer.availability[dayName];

    res.json({ success: true, data: { availability: dayAvailability, bookedSlots: bookings.map(b => ({ start: b.scheduledAt, duration: b.duration })) } });
  } catch (err) { next(err); }
};

exports.searchLawyers = async (req, res, next) => {
  try {
    const { q, specialization, state, maxBudget } = req.query;
    const query = { licenseVerified: true };
    if (specialization) query.specializations = { $in: [specialization] };
    if (state) query.barState = state;
    if (maxBudget) query.hourlyRate = { $lte: parseFloat(maxBudget) };

    const lawyers = await Lawyer.find(query)
      .populate({ path: 'user', select: 'firstName lastName avatar', match: q ? { $or: [{ firstName: { $regex: q, $options: 'i' } }, { lastName: { $regex: q, $options: 'i' } }] } : {} })
      .limit(20).sort({ rating: -1 });

    res.json({ success: true, data: { lawyers: lawyers.filter(l => l.user) } });
  } catch (err) { next(err); }
};
