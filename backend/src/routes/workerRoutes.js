const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const role = require('../middleware/role');
const { upload } = require('../middleware/upload');
const ctrl = require('../controllers/workerController');

const profileRules = (isCreate) => {
  const req = (chain) => (isCreate ? chain : chain.optional());
  return [
    req(body('category')).isMongoId().withMessage('Please choose a category'),
    req(body('city')).trim().notEmpty().withMessage('City is required'),
    body('area').optional().trim(),
    body('experienceYears').optional().isInt({ min: 0, max: 60 }).withMessage('Experience must be 0-60 years').toInt(),
    body('charges').optional().isFloat({ min: 0 }).withMessage('Charges must be a positive number').toFloat(),
    body('contactPhone').optional({ values: 'falsy' }).trim().matches(/^[0-9+\-\s]{7,15}$/).withMessage('Contact phone is not valid'),
    body('availabilityStatus').optional().isIn(['available', 'unavailable']).withMessage('Invalid availability'),
    body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description is too long'),
  ];
};

// Worker's own profile (multipart/form-data so a photo can be attached)
router.get('/me', auth, role('worker'), ctrl.myProfile);
router.post('/profile', auth, role('worker'), upload.single('photo'), profileRules(true), validate, ctrl.createProfile);
router.put('/profile', auth, role('worker'), upload.single('photo'), profileRules(false), validate, ctrl.updateProfile);

// Public search and profile page
router.get('/',
  [
    query('category').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid category'),
    query('availability').optional({ values: 'falsy' }).isIn(['available', 'unavailable']).withMessage('Invalid availability'),
    query('minRating').optional({ values: 'falsy' }).isFloat({ min: 0, max: 5 }).withMessage('minRating must be 0-5'),
    query('minExperience').optional({ values: 'falsy' }).isInt({ min: 0 }).withMessage('minExperience must be 0 or more'),
  ],
  validate, ctrl.search);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid worker id')], validate, ctrl.getById);

module.exports = router;
