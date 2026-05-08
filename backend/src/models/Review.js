const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  lawyer: { type: mongoose.Schema.Types.ObjectId, ref: 'Lawyer', required: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, maxlength: 100 },
  comment: { type: String, maxlength: 1000 },
  wouldRecommend: { type: Boolean, default: true },
  response: {
    text: String,
    respondedAt: Date
  },
  isVerified: { type: Boolean, default: false },
  isVisible: { type: Boolean, default: true }
}, { timestamps: true });

reviewSchema.index({ lawyer: 1, createdAt: -1 });
reviewSchema.index({ client: 1, lawyer: 1 }, { unique: true });

// Auto-update lawyer rating after save
reviewSchema.post('save', async function () {
  const Lawyer = mongoose.model('Lawyer');
  const reviews = await mongoose.model('Review').find({ lawyer: this.lawyer, isVisible: true });
  if (reviews.length > 0) {
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Lawyer.findByIdAndUpdate(this.lawyer, {
      rating: Math.round(avg * 10) / 10,
      reviewCount: reviews.length
    });
  }
});

module.exports = mongoose.model('Review', reviewSchema);
