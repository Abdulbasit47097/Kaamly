const { Category } = require('../models');
const HttpError = require('../utils/httpError');

// GET /api/categories  (public: active only; ?all=true for admin screens)
async function list(req, res) {
  const filter = req.query.all === 'true' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ name: 1 });
  res.json({ categories });
}

// POST /api/categories  (admin)
async function create(req, res) {
  const category = await Category.create({ name: req.body.name });
  res.status(201).json({ category });
}

// PUT /api/categories/:id  (admin)
async function update(req, res) {
  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.isActive !== undefined) updates.isActive = req.body.isActive;
  const category = await Category.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!category) throw new HttpError(404, 'Category not found');
  res.json({ category });
}

// DELETE /api/categories/:id  (admin) - soft delete so old profiles keep their category
async function deactivate(req, res) {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { returnDocument: 'after' }
  );
  if (!category) throw new HttpError(404, 'Category not found');
  res.json({ category });
}

module.exports = { list, create, update, deactivate };
