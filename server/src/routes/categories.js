const express = require('express');
const { body, validationResult } = require('express-validator');
const categoryController = require('../controllers/categoryController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validasi gagal',
            errors: errors.array()
        });
    }
    next();
};

// All routes require authentication
router.use(auth);

// Get all categories
router.get('/', categoryController.getAll);

// Create category
router.post('/', [
    body('name').trim().notEmpty().withMessage('Nama harus diisi'),
    body('type').isIn(['income', 'expense']).withMessage('Type harus income atau expense'),
    body('icon').notEmpty().withMessage('Icon harus diisi'),
    body('color').matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Color harus format hex (#RRGGBB)'),
    validate
], categoryController.create);

// Update category
router.put('/:id', [
    body('name').optional().trim().notEmpty(),
    body('icon').optional().notEmpty(),
    body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/),
    validate
], categoryController.update);

// Delete category
router.delete('/:id', categoryController.delete);

module.exports = router;
