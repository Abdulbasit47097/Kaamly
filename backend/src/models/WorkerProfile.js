const mongoose = require('mongoose');

const workerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    skills: [{ type: String, trim: true }],
    experienceYears: { type: Number, min: 0, default: 0 },
    city: { type: String, required: true, trim: true },
    area: { type: String, trim: true },
    description: { type: String, trim: true },
    charges: { type: Number, min: 0, default: 0 },
    contactPhone: { type: String, trim: true },
    photoUrl: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'suspended'], default: 'pending' },
    // Manual field for mid-term; later calculated from bookings and leave (FR-12)
    availabilityStatus: { type: String, enum: ['available', 'unavailable'], default: 'available' },
    avgRating: { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

workerProfileSchema.index({ status: 1, category: 1, city: 1 });

module.exports = mongoose.model('WorkerProfile', workerProfileSchema);
