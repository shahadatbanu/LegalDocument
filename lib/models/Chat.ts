import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['text', 'file', 'image', 'document-share', 'system'], default: 'text' },
  attachments: [{
    name: String,
    url: String,
    size: Number,
    mimeType: String,
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' }
  }],
  readBy: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, readAt: Date }],
  editedAt: Date,
  deletedAt: Date,
  isDeleted: { type: Boolean, default: false },
  metadata: mongoose.Schema.Types.Mixed
}, { timestamps: true });

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  type: { type: String, enum: ['direct', 'group', 'support'], default: 'direct' },
  title: String,
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  matter: String,
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  lastActivity: Date,
  isActive: { type: Boolean, default: true },
  metadata: mongoose.Schema.Types.Mixed
}, { timestamps: true });

conversationSchema.index({ participants: 1, lastActivity: -1 });

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
export const Conversation = mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);
