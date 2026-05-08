const mongoose = require('mongoose');

// ── Individual payment record (local, no gateway) ─────────────────
const paymentSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type:        { type: String, enum: ['subscription','consultation','document','platform-fee'], required: true },
  amount:      { type: Number, required: true }, // stored in cents
  currency:    { type: String, default: 'usd' },
  status:      { type: String, enum: ['pending','succeeded','failed','refunded'], default: 'pending' },
  description: String,
  paymentRef:  String,   // local reference e.g. PAY-XXXXXXXX
  metadata:    mongoose.Schema.Types.Mixed,
  refund: {
    amount:     Number,
    reason:     String,
    refundedAt: Date
  },
  booking:  { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  document: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
  paidAt:   Date
}, { timestamps: true });

// ── Subscription plan catalogue (static reference) ────────────────
const subscriptionPlanSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  slug:        { type: String, enum: ['free','basic','pro','enterprise'], unique: true },
  price:       { monthly: Number, annual: Number },
  limits: {
    documents:      { type: Number, default: 3 },
    templates:      { type: Number, default: 5 },
    storage:        { type: Number, default: 100 },   // MB
    signatures:     { type: Number, default: 3 },
    aiQueries:      { type: Number, default: 10 },
    consultations:  { type: Number, default: 0 }
  },
  features:   [String],
  isActive:   { type: Boolean, default: true },
  order:      Number,
  popular:    { type: Boolean, default: false },
  color:      String,
  description: String
}, { timestamps: true });

const Payment          = mongoose.model('Payment', paymentSchema);
const SubscriptionPlan = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);

module.exports = { Payment, SubscriptionPlan };
