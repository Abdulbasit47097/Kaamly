const { WorkerProfile, User, Category } = require('../models');
const HttpError = require('../utils/httpError');

// GET /api/admin/workers?status=pending
async function listWorkers(req, res) {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const workers = await WorkerProfile.find(filter)
    .populate([
      { path: 'user', select: 'name email phone' },
      { path: 'category', select: 'name' },
    ])
    .sort({ createdAt: -1 });
  res.json({ workers });
}

// PATCH /api/admin/workers/:id/status  body: { status: 'approved' | 'suspended' | 'pending' }
async function setWorkerStatus(req, res) {
  const profile = await WorkerProfile.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { returnDocument: 'after' }
  ).populate([
    { path: 'user', select: 'name email phone' },
    { path: 'category', select: 'name' },
  ]);
  if (!profile) throw new HttpError(404, 'Worker profile not found');
  res.json({ profile });
}

// GET /api/admin/stats - small numbers for the admin dashboard
async function stats(req, res) {
  const [customers, workers, pending, approved, suspended, categories] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'worker' }),
    WorkerProfile.countDocuments({ status: 'pending' }),
    WorkerProfile.countDocuments({ status: 'approved' }),
    WorkerProfile.countDocuments({ status: 'suspended' }),
    Category.countDocuments({ isActive: true }),
  ]);
  res.json({ customers, workers, pending, approved, suspended, categories });
}

module.exports = { listWorkers, setWorkerStatus, stats };
