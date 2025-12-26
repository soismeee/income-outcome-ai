const db = require('../config/database');

// Get all budgets for current month
exports.getAll = async (req, res, next) => {
    try {
        const { month, year } = req.query;
        const now = new Date();
        const targetMonth = month || now.getMonth() + 1;
        const targetYear = year || now.getFullYear();

        const budgets = await db('budgets as b')
            .join('categories as c', 'b.category_id', 'c.id')
            .where({
                'b.user_id': req.user.id,
                'b.month': targetMonth,
                'b.year': targetYear
            })
            .select(
                'b.id',
                'b.category_id',
                'b.monthly_limit',
                'b.month',
                'b.year',
                'c.name as category_name',
                'c.icon as category_icon',
                'c.color as category_color'
            );

        // Get spent amount for each budget category
        const budgetsWithSpent = await Promise.all(budgets.map(async (budget) => {
            const startDate = `${targetYear}-${String(targetMonth).padStart(2, '0')}-01`;
            const endDate = `${targetYear}-${String(targetMonth).padStart(2, '0')}-31`;

            const spent = await db('transactions')
                .where({
                    user_id: req.user.id,
                    category_id: budget.category_id,
                    type: 'expense'
                })
                .whereBetween('date', [startDate, endDate])
                .sum('amount as total')
                .first();

            return {
                ...budget,
                spent: parseFloat(spent.total) || 0
            };
        }));

        res.json({
            success: true,
            data: budgetsWithSpent
        });
    } catch (error) {
        next(error);
    }
};

// Create or update budget
exports.upsert = async (req, res, next) => {
    try {
        const { category_id, monthly_limit, month, year } = req.body;
        const now = new Date();
        const targetMonth = month || now.getMonth() + 1;
        const targetYear = year || now.getFullYear();

        // Check if budget exists
        const existing = await db('budgets')
            .where({
                user_id: req.user.id,
                category_id,
                month: targetMonth,
                year: targetYear
            })
            .first();

        let budget;
        if (existing) {
            // Update
            await db('budgets')
                .where('id', existing.id)
                .update({ monthly_limit });

            budget = await db('budgets').where('id', existing.id).first();
        } else {
            // Create
            const [id] = await db('budgets').insert({
                user_id: req.user.id,
                category_id,
                monthly_limit,
                month: targetMonth,
                year: targetYear
            });

            budget = await db('budgets').where('id', id).first();
        }

        res.status(existing ? 200 : 201).json({
            success: true,
            message: existing ? 'Budget berhasil diperbarui' : 'Budget berhasil ditambahkan',
            data: budget
        });
    } catch (error) {
        next(error);
    }
};

// Delete budget
exports.delete = async (req, res, next) => {
    try {
        const deleted = await db('budgets')
            .where({ id: req.params.id, user_id: req.user.id })
            .del();

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Budget tidak ditemukan'
            });
        }

        res.json({
            success: true,
            message: 'Budget berhasil dihapus'
        });
    } catch (error) {
        next(error);
    }
};
