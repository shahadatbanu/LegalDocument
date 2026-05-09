import mongoose from 'mongoose';

const fieldSchema = new mongoose.Schema({
  id: { type: String, required: true },
  label: { type: String, required: true },
  type: {
    type: String,
    enum: ['text', 'textarea', 'number', 'date', 'select', 'radio', 'checkbox', 'email', 'phone', 'address', 'signature', 'currency'],
    required: true
  },
  placeholder: String,
  required: { type: Boolean, default: false },
  options: [{ label: String, value: String }],
  defaultValue: mongoose.Schema.Types.Mixed,
  validations: {
    min: Number,
    max: Number,
    minLength: Number,
    maxLength: Number,
    pattern: String,
    patternMessage: String
  },
  conditionalLogic: {
    enabled: { type: Boolean, default: false },
    conditions: [{
      fieldId: String,
      operator: { type: String, enum: ['equals', 'notEquals', 'contains', 'greaterThan', 'lessThan', 'isEmpty', 'isNotEmpty'] },
      value: mongoose.Schema.Types.Mixed
    }],
    action: { type: String, enum: ['show', 'hide', 'require', 'optional'], default: 'show' },
    logic: { type: String, enum: ['AND', 'OR'], default: 'AND' }
  },
  helpText: String,
  section: String,
  order: Number
});

const templateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['business', 'family', 'real-estate', 'employment', 'estate-planning', 'intellectual-property', 'immigration', 'finance', 'general', 'compliance'],
    required: true
  },
  subcategory: String,
  icon: String,
  thumbnail: String,
  fields: [fieldSchema],
  sections: [{
    id: String,
    title: String,
    description: String,
    order: Number
  }],
  content: { type: String, required: true },
  contentVariables: [String],
  requiredPlan: {
    type: String,
    enum: ['free', 'basic', 'pro', 'enterprise'],
    default: 'free'
  },
  tags: [String],
  stateSpecific: [String],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  version: { type: String, default: '1.0' },
  lastReviewedAt: Date,
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  usageCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  estimatedTime: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

templateSchema.index({ category: 1, requiredPlan: 1, isActive: 1 });
templateSchema.index({ tags: 1, stateSpecific: 1 });

export default mongoose.models.Template || mongoose.model('Template', templateSchema);
