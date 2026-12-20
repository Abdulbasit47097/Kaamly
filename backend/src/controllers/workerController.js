const { WorkerProfile, Category } = require('../models');
const HttpError = require('../utils/httpError');

const EDITABLE = [
  'category', 'skills', 'experienceYears', 'city', 'area',
  'description', 'charges', 'contactPhone', 'availabilityStatus',
];

function pickProfileFields(body) {
  const data = {};
  for (const key of EDITABLE) if (body[key] !== undefined) data[key] = body[key];
  // skills can arrive as "a, b, c" from a multipart form
  if (typeof data.skills === 'string') {
    data.skills = data.skills.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return data;
}

async function assertActiveCategory(id) {
  if (!id) return;
  const cat = await Category.findById(id);
  if (!cat || !cat.isActive) throw new HttpError(400, 'Please choose a valid category');
}

// Public pages only need the name and phone, never the email
const populateProfile = [
  { path: 'user', select: 'name phone' },
  { path: 'category', select: 'name' },
];

// POST /api/workers/profile  (worker) - new profiles start as "pending"
async function createProfile(req, res) {
  const existing = await WorkerProfile.findOne({ user: req.user._id });
  if (existing) throw new HttpError(400, 'Profile already exists, edit it instead');

  const data = pickProfileFields(req.body);
  await assertActiveCategory(data.category);
  if (req.file) data.photoUrl = `/uploads/${req.file.filename}`;

  const profile = await WorkerProfile.create({ ...data, user: req.user._id, status: 'pending' });
  await profile.populate(populateProfile);
  res.status(201).json({ profile });
}

// PUT /api/workers/profile  (worker edits own; status is not editable here)
async function updateProfile(req, res) {
  const profile = await WorkerProfile.findOne({ user: req.user._id });
  if (!profile) throw new HttpError(404, 'Create your profile first');

  const data = pickProfileFields(req.body);
  await assertActiveCategory(data.category);
  if (req.file) data.photoUrl = `/uploads/${req.file.filename}`;

  profile.set(data);
  await profile.save();
  await profile.populate(populateProfile);
  res.json({ profile });
}

// GET /api/workers/me  (worker)
async function myProfile(req, res) {
  const profile = await WorkerProfile.findOne({ user: req.user._id }).populate(populateProfile);
  res.json({ profile }); // null if not created yet
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/workers?category=&city=&availability=&minRating=&minExperience=&q=&page=&limit=
// Public search: returns ONLY approved workers.
async function search(req, res) {
  const { category, city, availability, minRating, minExperience, q, sort } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);

  const filter = { status: 'approved' };
  if (category) filter.category = category;
  if (city) filter.city = new RegExp(`^${escapeRegex(city.trim())}$`, 'i');
  if (availability) filter.availabilityStatus = availability;
  if (minRating) filter.avgRating = { $gte: Number(minRating) };
  if (minExperience) filter.experienceYears = { $gte: Number(minExperience) };
  if (q) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ skills: rx }, { description: rx }, { area: rx }];
  }

  const sorts = {
    rating: { avgRating: -1, experienceYears: -1 },
    experience: { experienceYears: -1 },
    chargesLow: { charges: 1 },
    newest: { createdAt: -1 },
  };

  const [workers, total] = await Promise.all([
    WorkerProfile.find(filter)
      .populate(populateProfile)
      .sort(sorts[sort] || sorts.rating)
      .skip((page - 1) * limit)
      .limit(limit),
    WorkerProfile.countDocuments(filter),
  ]);

  res.json({ workers, total, page, pages: Math.ceil(total / limit) || 1 });
}

// GET /api/workers/:id  (public profile page, approved only)
async function getById(req, res) {
  const profile = await WorkerProfile.findOne({ _id: req.params.id, status: 'approved' })
    .populate(populateProfile);
  if (!profile) throw new HttpError(404, 'Worker not found');
  res.json({ profile });
}

module.exports = { createProfile, updateProfile, myProfile, search, getById };
