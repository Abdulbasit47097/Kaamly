const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const ctrl = require('../controllers/categoryController');

const idParam = param('id').isMongoId().withMessage('Invalid category id');

router.get('/', ctrl.list);
router.post('/', auth, role('admin'),
  [body('name').trim().notEmpty().withMessage('Category name is required')],
  validate, ctrl.create);
router.put('/:id', auth, role('admin'),
  [
    idParam,
    body('name').optional().trim().notEmpty().withMessage('Category name cannot be empty'),
    body('isActive').optional().isBoolean().withMessage('isActive must be true or false').toBoolean(),
  ],
  validate, ctrl.update);
router.delete('/:id', auth, role('admin'), [idParam], validate, ctrl.deactivate);

module.exports = router;
