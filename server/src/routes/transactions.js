const express = require('express');
const { body, validationResult } = require('express-validator');
const transactionController = require('../controllers/transactionController');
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

// Get all transactions
router.get('/', transactionController.getAll);

// Get single transaction
router.get('/:id', transactionController.getOne);

// Create transaction
router.post('/', [
    body('type').isIn(['income', 'expense']).withMessage('Type harus income atau expense'),
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount harus lebih dari 0'),
    body('category_id').isInt().withMessage('Category ID harus angka'),
    body('date').isDate().withMessage('Date harus format YYYY-MM-DD'),
    validate
], transactionController.create);

// Update transaction
router.put('/:id', [
    body('type').optional().isIn(['income', 'expense']),
    body('amount').optional().isFloat({ min: 0.01 }),
    body('category_id').optional().isInt(),
    body('date').optional().isDate(),
    validate
], transactionController.update);

// Delete transaction
router.delete('/:id', transactionController.delete);

module.exports = router;
