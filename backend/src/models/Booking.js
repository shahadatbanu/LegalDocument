const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  client:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lawyer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lawyerProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer' },
  type:          { type: String, enum: ['consultation','document-review','case-management','follow-up'], default: 'consultation' },
  mode:          { type: String, enum: ['video','phone','in-person'], default: 'video' },
  scheduledAt:   { type: Date, required: true },
  duration:      { type: Number, default: 60 }, // minutes
  endTime:       Date,
  timezone:      { type: String, default: 'America/New_York' },
  status: {
    type: String,
    enum: ['pending','confirmed','in-progress','completed','cancelled','no-show','rescheduled'],
    default: 'pending'
  },
  subject:      { type: String, required: true },
  description:  String,
  notes:        String,
  lawyerNotes:  String,
  documents:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
  meetingUrl:   String,
  meetingId:    String,

  // ── Payment (local — no Stripe) ─────────────────────────────────
  payment: {
    amount:     Number,          // in cents
    currency:   { type: String, default: 'usd' },
    status:     { type: String, enum: ['pending','paid','refunded','waived'], default: 'pending' },
    paymentRef: String,          // local ref e.g. PAY-XXXXXXXX
    paidAt:     Date
  },

  cancellation: {
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason:      String,
    cancelledAt: Date,
    refundAmount: Number
  },
  rescheduled: {
    from: Date,
    by:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at:   Date
  },
  reminders: [{
    type:          { type: String, enum: ['email','sms'] },
    sentAt:        Date,
    minutesBefore: Number
  }],
  review: {
    rating:      { type: Number, min: 1, max: 5 },
    comment:     String,
    submittedAt: Date
  },
  followUpRequired: { type: Boolean, default: false },
  followUpBooking:  { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }
}, { timestamps: true });

bookingSchema.index({ client: 1, scheduledAt: 1 });
bookingSchema.index({ lawyer: 1, scheduledAt: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
