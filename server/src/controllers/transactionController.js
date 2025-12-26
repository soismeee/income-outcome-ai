const db = require('../config/database');

// Get all transactions for user
exports.getAll = async (req, res, next) => {
    try {
        const { type, category_id, start_date, end_date, limit = 50, offset = 0 } = req.query;

        let query = db('transactions as t')
            .join('categories as c', 't.category_id', 'c.id')
            .where('t.user_id', req.user.id)
            .select(
                't.id',
                't.type',
                't.amount',
                't.date',
                't.description',
                't.is_recurring',
                't.created_at',
                't.category_id',
                'c.name as category_name',
                'c.icon as category_icon',
                'c.color as category_color'
            )
            .orderBy('t.date', 'desc')
            .orderBy('t.created_at', 'desc');

        // Filters
        if (type) query = query.where('t.type', type);
        if (category_id) query = query.where('t.category_id', category_id);
        if (start_date) query = query.where('t.date', '>=', start_date);
        if (end_date) query = query.where('t.date', '<=', end_date);

        // Pagination
        query = query.limit(parseInt(limit)).offset(parseInt(offset));

        const transactions = await query;

        res.json({
            success: true,
            data: transactions
        });
    } catch (error) {
        next(error);
    }
};

// Get single transaction
exports.getOne = async (req, res, next) => {
    try {
        const transaction = await db('transactions as t')
            .join('categories as c', 't.category_id', 'c.id')
            .where({ 't.id': req.params.id, 't.user_id': req.user.id })
            .select(
                't.*',
                'c.name as category_name',
                'c.icon as category_icon',
                'c.color as category_color'
            )
            .first();

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaksi tidak ditemukan'
            });
        }

        res.json({
            success: true,
            data: transaction
        });
    } catch (error) {
        next(error);
    }
};

// Create transaction
exports.create = async (req, res, next) => {
    try {
        const { type, amount, category_id, date, description, is_recurring } = req.body;

        const [id] = await db('transactions').insert({
            user_id: req.user.id,
            type,
            amount,
            category_id,
            date,
            description,
            is_recurring: is_recurring || false
        });

        const transaction = await db('transactions').where('id', id).first();

        res.status(201).json({
            success: true,
            message: 'Transaksi berhasil ditambahkan',
            data: transaction
        });
    } catch (error) {
        next(error);
    }
};

// Update transaction
exports.update = async (req, res, next) => {
    try {
        const { type, amount, category_id, date, description, is_recurring } = req.body;

        const existing = await db('transactions')
            .where({ id: req.params.id, user_id: req.user.id })
            .first();

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Transaksi tidak ditemukan'
            });
        }

        await db('transactions')
            .where({ id: req.params.id, user_id: req.user.id })
            .update({
                type,
                amount,
                category_id,
                date,
                description,
                is_recurring
            });

        const transaction = await db('transactions').where('id', req.params.id).first();

        res.json({
            success: true,
            message: 'Transaksi berhasil diperbarui',
            data: transaction
        });
    } catch (error) {
        next(error);
    }
};

// Delete transaction
exports.delete = async (req, res, next) => {
    try {
        const deleted = await db('transactions')
            .where({ id: req.params.id, user_id: req.user.id })
            .del();

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Transaksi tidak ditemukan'
            });
        }

        res.json({
            success: true,
            message: 'Transaksi berhasil dihapus'
        });
    } catch (error) {
        next(error);
    }
};
