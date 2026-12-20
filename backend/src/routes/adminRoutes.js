const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const ctrl = require('../controllers/adminController');

router.use(auth, role('admin'));

router.get('/stats', ctrl.stats);
router.get('/workers',
  [query('status').optional({ values: 'falsy' }).isIn(['pending', 'approved', 'suspended']).withMessage('Invalid status')],
  validate, ctrl.listWorkers);
router.patch('/workers/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid worker id'),
    body('status').isIn(['approved', 'suspended', 'pending']).withMessage('Status must be approved, suspended or pending'),
  ],
  validate, ctrl.setWorkerStatus);

module.exports = router;
