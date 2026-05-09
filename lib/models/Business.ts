import mongoose from 'mongoose';

const businessSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['sole-proprietorship', 'llc', 'corporation', 'partnership', 's-corp'],
    required: true
  },
  ein: { type: String, unique: true },
  registrationState: String,
  registrationDate: Date,
  businessAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'US' }
  },
  mailingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'US' }
  },
  description: String,
  industry: String,
  status: { type: String, enum: ['draft', 'submitted', 'approved', 'rejected'], default: 'draft' },
  documents: [{
    type: String,
    name: String,
    url: String,
    uploadedAt: Date
  }],
  approvedAt: Date,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: String
}, { timestamps: true });

export default mongoose.models.Business || mongoose.model('Business', businessSchema);
