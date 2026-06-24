const { Router } = require('express');
const { body, query } = require('express-validator');
const EventController = require('../controllers/eventController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = Router();

const createRules = [
  body('title').trim().notEmpty().withMessage('El título es obligatorio').isLength({ max: 150 }),
  body('date').isISO8601().withMessage('La fecha debe ser una fecha válida (ISO 8601)'),
  body('endDate').optional().isISO8601().withMessage('La fecha de fin debe ser válida'),
  body('categoryId').isMongoId().withMessage('El ID de categoría es inválido'),
  body('location').optional().isLength({ max: 200 }),
  body('description').optional().isLength({ max: 2000 }),
  body('capacity').optional().isInt({ min: 1 }).withMessage('La capacidad debe ser un entero ≥ 1'),
  body('isPublic').optional().isBoolean(),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'cancelled', 'finished'])
    .withMessage('Estado inválido'),
];

const updateRules = [
  body('title').optional().trim().notEmpty().isLength({ max: 150 }),
  body('date').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
  body('categoryId').optional().isMongoId(),
  body('location').optional().isLength({ max: 200 }),
  body('description').optional().isLength({ max: 2000 }),
  body('capacity').optional().isInt({ min: 1 }),
  body('isPublic').optional().isBoolean(),
  body('status').optional().isIn(['draft', 'published', 'cancelled', 'finished']),
];

// GET /api/events  (pública)
router.get('/', EventController.getAll);

// GET /api/events/:id  (pública)
router.get('/:id', EventController.getById);

// POST /api/events  (protegida)
router.post('/', authenticate, createRules, validate, EventController.create);

// PUT /api/events/:id  (protegida)
router.put('/:id', authenticate, updateRules, validate, EventController.update);

// DELETE /api/events/:id  (protegida)
router.delete('/:id', authenticate, EventController.remove);

module.exports = router;
