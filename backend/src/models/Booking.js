// Designed now, APIs come after the mid-term (FR-09 to FR-11)
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkerProfile', required: true },
    jobDetails: { type: String, trim: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true }, // "HH:mm"
    endTime: { type: String, required: true },
    status: {
      type: String,
      enum: ['requested', 'confirmed', 'completed', 'cancelled', 'rejected'],
      default: 'requested',
    },
  },
  { timestamps: true }
);

bookingSchema.index({ worker: 1, date: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
