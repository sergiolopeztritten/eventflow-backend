const { Router } = require('express');
const { body } = require('express-validator');
const CategoryController = require('../controllers/categoryController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = Router();

const nameRule = body('name')
  .optional()
  .trim()
  .notEmpty()
  .withMessage('El nombre no puede estar vacío')
  .isLength({ max: 50 });

const colorRule = body('color')
  .optional()
  .matches(/^#[0-9A-Fa-f]{6}$/)
  .withMessage('El color debe ser un hex válido (#RRGGBB)');

// GET /api/categories  (pública)
router.get('/', CategoryController.getAll);

// GET /api/categories/:id  (pública)
router.get('/:id', CategoryController.getById);

// POST /api/categories  (protegida)
router.post(
  '/',
  authenticate,
  [
    body('name').trim().notEmpty().withMessage('El nombre es obligatorio').isLength({ max: 50 }),
    colorRule,
    body('description').optional().isLength({ max: 200 }),
  ],
  validate,
  CategoryController.create
);

// PUT /api/categories/:id  (protegida)
router.put('/:id', authenticate, [nameRule, colorRule], validate, CategoryController.update);

// DELETE /api/categories/:id  (protegida)
router.delete('/:id', authenticate, CategoryController.remove);

module.exports = router;
