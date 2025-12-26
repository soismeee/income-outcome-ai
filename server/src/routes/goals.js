const express = require('express');
const { body, validationResult } = require('express-validator');
const goalController = require('../controllers/goalController');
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

// Get all goals
router.get('/', goalController.getAll);

// Get single goal
router.get('/:id', goalController.getOne);

// Create goal
router.post('/', [
    body('name').trim().notEmpty().withMessage('Nama harus diisi'),
    body('icon').notEmpty().withMessage('Icon harus diisi'),
    body('color').matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Color harus format hex'),
    body('target_amount').isFloat({ min: 0 }).withMessage('Target amount harus angka positif'),
    validate
], goalController.create);

// Update goal
router.put('/:id', [
    body('name').optional().trim().notEmpty(),
    body('target_amount').optional().isFloat({ min: 0 }),
    body('current_amount').optional().isFloat({ min: 0 }),
    validate
], goalController.update);

// Add contribution
router.post('/:id/contribute', [
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount harus lebih dari 0'),
    validate
], goalController.addContribution);

// Delete goal
router.delete('/:id', goalController.delete);

module.exports = router;
