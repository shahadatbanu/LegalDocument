const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  legalName: { type: String, required: true },
  dba: String, // Doing Business As
  entityType: {
    type: String,
    enum: ['sole-proprietorship','llc','corporation','s-corporation','partnership','nonprofit','lp','llp'],
    required: true
  },
  state: { type: String, required: true },
  registrationNumber: String,
  ein: String, // Employer Identification Number
  status: {
    type: String,
    enum: ['pending','in-review','approved','rejected','active','dissolved','suspended'],
    default: 'pending'
  },
  registeredAgent: {
    name: String, address: String, city: String,
    state: String, zipCode: String, email: String, phone: String
  },
  principalAddress: {
    street: String, city: String, state: String,
    zipCode: String, country: { type: String, default: 'US' }
  },
  mailingAddress: {
    street: String, city: String, state: String,
    zipCode: String, country: { type: String, default: 'US' }
  },
  officers: [{
    name: String,
    title: { type: String, enum: ['president','ceo','cfo','secretary','treasurer','director','manager','member'] },
    email: String,
    ownershipPercentage: Number,
    address: String
  }],
  purpose: String,
  naicsCode: String,
  industry: String,
  fiscalYearEnd: String,
  annualReport: {
    dueDate: Date,
    lastFiled: Date,
    status: { type: String, enum: ['current','due','overdue','not-required'] }
  },
  licenses: [{
    type: String, number: String, issuedBy: String,
    issuedDate: Date, expirationDate: Date, status: String
  }],
  documents: [{
    type: String,
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
    name: String,
    uploadedAt: Date
  }],
  complianceChecklist: [{
    item: String, required: Boolean, completed: Boolean,
    completedAt: Date, dueDate: Date, notes: String
  }],
  filingFee: Number,
  paymentStatus: { type: String, enum: ['pending','paid','waived'], default: 'pending' },
  filedAt: Date,
  approvedAt: Date
}, { timestamps: true });

businessSchema.index({ owner: 1, status: 1 });

module.exports = mongoose.model('Business', businessSchema);
