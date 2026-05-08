const mongoose = require('mongoose');

const auditEventSchema = new mongoose.Schema({
  action: {
    type: String,
    enum: ['created','viewed','edited','shared','signed','declined',
           'downloaded','sent-for-signature','reminder-sent','completed','archived','deleted']
  },
  actor:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorEmail: String,
  actorName:  String,
  timestamp:  { type: Date, default: Date.now },
  ipAddress:  String,
  userAgent:  String,
  details:    mongoose.Schema.Types.Mixed
});

const signatureSchema = new mongoose.Schema({
  signer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  signerEmail:   { type: String, required: true },
  signerName:    { type: String, required: true },
  role:          { type: String, default: 'signer' },
  order:         { type: Number, default: 1 },
  status:        { type: String, enum: ['pending','sent','viewed','signed','declined'], default: 'pending' },
  signedAt:      Date,
  declinedAt:    Date,
  declineReason: String,
  signatureData: String,   // base64 image of signature
  signatureType: { type: String, enum: ['draw','type','upload'] },
  ipAddress:     String,
  userAgent:     String,
  token:         String,   // unique signing link token
  sentAt:        Date,
  viewedAt:      Date
});

const documentSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: String,
  owner:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  template:    { type: mongoose.Schema.Types.ObjectId, ref: 'Template' },
  category:    String,
  status: {
    type: String,
    enum: ['draft','pending-signature','partially-signed','completed','declined','archived','expired'],
    default: 'draft'
  },
  content:     { type: String, required: true },
  rawContent:  String,
  formData:    { type: Map, of: mongoose.Schema.Types.Mixed },

  // ── Storage (local filesystem by default) ─────────────────────
  fileUrl:   String,    // /uploads/... for local or https://... for cloud
  filePath:  String,    // relative path on disk
  fileSize:  Number,
  mimeType:  String,

  version:  { type: Number, default: 1 },
  versions: [{
    version:   Number,
    fileUrl:   String,
    createdAt: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note:      String
  }],

  signatures:   [signatureSchema],
  signingOrder: { type: Boolean, default: false },
  expiresAt:    Date,
  completedAt:  Date,
  auditTrail:   [auditEventSchema],

  sharedWith: [{
    user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email:      String,
    permission: { type: String, enum: ['view','edit','sign'], default: 'view' },
    sharedAt:   Date,
    shareToken: String
  }],

  tags:          [String],
  isConfidential: { type: Boolean, default: false },
  lawyer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  matter:        String
}, { timestamps: true });

documentSchema.index({ owner: 1, status: 1 });
documentSchema.index({ 'signatures.signerEmail': 1, 'signatures.token': 1 });

module.exports = mongoose.model('Document', documentSchema);
