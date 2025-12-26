const db = require('../config/database');

// Get all categories (default + user's custom)
exports.getAll = async (req, res, next) => {
    try {
        const { type } = req.query;

        let query = db('categories')
            .where(function () {
                this.where('is_default', true)
                    .orWhere('user_id', req.user.id);
            })
            .select('id', 'name', 'type', 'icon', 'color', 'is_default')
            .orderBy('is_default', 'desc')
            .orderBy('name', 'asc');

        if (type) query = query.where('type', type);

        const categories = await query;

        // Group by type
        const grouped = {
            income: categories.filter(c => c.type === 'income'),
            expense: categories.filter(c => c.type === 'expense')
        };

        res.json({
            success: true,
            data: type ? categories : grouped
        });
    } catch (error) {
        next(error);
    }
};

// Create custom category
exports.create = async (req, res, next) => {
    try {
        const { name, type, icon, color } = req.body;

        const [id] = await db('categories').insert({
            user_id: req.user.id,
            name,
            type,
            icon,
            color,
            is_default: false
        });

        const category = await db('categories').where('id', id).first();

        res.status(201).json({
            success: true,
            message: 'Kategori berhasil ditambahkan',
            data: category
        });
    } catch (error) {
        next(error);
    }
};

// Update category (only user's custom categories)
exports.update = async (req, res, next) => {
    try {
        const { name, icon, color } = req.body;

        const existing = await db('categories')
            .where({ id: req.params.id, user_id: req.user.id, is_default: false })
            .first();

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Kategori tidak ditemukan atau tidak dapat diedit'
            });
        }

        await db('categories')
            .where('id', req.params.id)
            .update({ name, icon, color });

        const category = await db('categories').where('id', req.params.id).first();

        res.json({
            success: true,
            message: 'Kategori berhasil diperbarui',
            data: category
        });
    } catch (error) {
        next(error);
    }
};

// Delete category (only user's custom categories)
exports.delete = async (req, res, next) => {
    try {
        // Check if category has transactions
        const hasTransactions = await db('transactions')
            .where('category_id', req.params.id)
            .first();

        if (hasTransactions) {
            return res.status(400).json({
                success: false,
                message: 'Kategori tidak dapat dihapus karena memiliki transaksi'
            });
        }

        const deleted = await db('categories')
            .where({ id: req.params.id, user_id: req.user.id, is_default: false })
            .del();

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Kategori tidak ditemukan atau tidak dapat dihapus'
            });
        }

        res.json({
            success: true,
            message: 'Kategori berhasil dihapus'
        });
    } catch (error) {
        next(error);
    }
};
