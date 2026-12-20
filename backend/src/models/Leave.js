// Designed now, APIs come after the mid-term (FR-12)
const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema(
  {
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkerProfile', required: true },
    fromDateTime: { type: Date, required: true },
    toDateTime: { type: Date, required: true },
    reason: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Leave', leaveSchema);
