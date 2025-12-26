const express = require('express');
const { body, validationResult } = require('express-validator');
const budgetController = require('../controllers/budgetController');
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

// Get all budgets
router.get('/', budgetController.getAll);

// Create or update budget
router.post('/', [
    body('category_id').isInt().withMessage('Category ID harus angka'),
    body('monthly_limit').isFloat({ min: 0 }).withMessage('Monthly limit harus angka positif'),
    validate
], budgetController.upsert);

// Delete budget
router.delete('/:id', budgetController.delete);

module.exports = router;
