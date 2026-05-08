const mongoose = require('mongoose');

const lawyerSchema = new mongoose.Schema({
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  barNumber:       { type: String, required: true },
  barState:        { type: String, required: true },
  licenseVerified: { type: Boolean, default: false },
  licenseDocument: String,
  specializations: [{
    type: String,
    enum: [
      'family-law','business-law','estate-planning','real-estate',
      'employment-law','immigration','criminal-defense','intellectual-property',
      'tax-law','bankruptcy','personal-injury','contract-law',
      'corporate-law','civil-litigation','other'
    ]
  }],
  biography: { type: String, maxlength: 2000 },
  education: [{
    institution: String, degree: String, year: Number, honors: String
  }],
  experience: [{
    firm: String, title: String, from: Date, to: Date, description: String
  }],
  languages:         [String],
  hourlyRate:        { type: Number, required: true },
  consultationFee:   { type: Number, default: 0 },
  freeConsultation:  { type: Boolean, default: false },
  availability: {
    monday:    { available: Boolean, slots: [{ start: String, end: String }] },
    tuesday:   { available: Boolean, slots: [{ start: String, end: String }] },
    wednesday: { available: Boolean, slots: [{ start: String, end: String }] },
    thursday:  { available: Boolean, slots: [{ start: String, end: String }] },
    friday:    { available: Boolean, slots: [{ start: String, end: String }] },
    saturday:  { available: Boolean, slots: [{ start: String, end: String }] },
    sunday:    { available: Boolean, slots: [{ start: String, end: String }] }
  },
  rating:          { type: Number, default: 0, min: 0, max: 5 },
  reviewCount:     { type: Number, default: 0 },
  totalEarnings:   { type: Number, default: 0 },  // stored in cents
  completedCases:  { type: Number, default: 0 },
  responseTime:    { type: String, default: 'Within 24 hours' },
  isAvailable:     { type: Boolean, default: true },
  featuredUntil:   Date,

  // ── Payout info (local — no Stripe Connect) ──────────────────────
  payoutInfo: {
    method:       { type: String, enum: ['bank','paypal','check'], default: 'bank' },
    accountRef:   String,   // encrypted bank/paypal reference stored locally
    paypalEmail:  String
  },

  badges: [{ type: String, enum: ['verified','top-rated','quick-responder','expert'] }]
}, { timestamps: true });

lawyerSchema.index({ specializations: 1, barState: 1, rating: -1 });

module.exports = mongoose.model('Lawyer', lawyerSchema);
