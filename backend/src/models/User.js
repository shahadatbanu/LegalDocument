const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName:  { type: String, required: true, trim: true },
  lastName:   { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true },
  password:   { type: String, required: true, minlength: 8 },
  role:       { type: String, enum: ['client','lawyer','admin'], default: 'client' },
  avatar:     String,
  phone:      String,
  address: {
    street: String, city: String, state: String,
    zipCode: String, country: { type: String, default: 'US' }
  },

  // ── Subscription (fully local — no Stripe) ─────────────────────
  subscription: {
    plan:               { type: String, enum: ['free','basic','pro','enterprise'], default: 'free' },
    status:             { type: String, enum: ['active','inactive','cancelled','past_due'], default: 'inactive' },
    billingPeriod:      { type: String, enum: ['monthly','annual'], default: 'monthly' },
    localSubscriptionId: String,   // our own reference, e.g. SUB-XXXXXXXX
    currentPeriodStart: Date,
    currentPeriodEnd:   Date,
    cancelAtPeriodEnd:  { type: Boolean, default: false }
  },

  emailVerified:          { type: Boolean, default: false },
  emailVerificationToken: String,
  passwordResetToken:     String,
  passwordResetExpire:    Date,
  lastLogin:              Date,
  loginHistory: [{ ip: String, userAgent: String, timestamp: Date }],
  isActive:   { type: Boolean, default: true },
  isBlocked:  { type: Boolean, default: false },
  preferences: {
    notifications: {
      email: { type: Boolean, default: true },
      sms:   { type: Boolean, default: false }
    },
    language: { type: String, default: 'en' },
    timezone: { type: String, default: 'America/New_York' }
  }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.emailVerificationToken;
  delete obj.passwordResetToken;
  return obj;
};

userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', userSchema);
