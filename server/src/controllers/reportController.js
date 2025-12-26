const db = require('../config/database');

// Get monthly summary
exports.getSummary = async (req, res, next) => {
    try {
        const { startDate: qStartDate, endDate: qEndDate, month, year } = req.query;
        let startDate, endDate;

        if (qStartDate && qEndDate) {
            startDate = qStartDate;
            endDate = qEndDate;
        } else {
            const now = new Date();
            const targetMonth = parseInt(month) || now.getMonth() + 1;
            const targetYear = parseInt(year) || now.getFullYear();
            startDate = `${targetYear}-${String(targetMonth).padStart(2, '0')}-01`;
            // Get last day of month
            const lastDay = new Date(targetYear, targetMonth, 0).getDate();
            endDate = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${lastDay}`;
        }

        // Get income total
        const income = await db('transactions')
            .where({ user_id: req.user.id, type: 'income' })
            .whereBetween('date', [startDate, endDate])
            .sum('amount as total')
            .first();

        // Get expense total
        const expense = await db('transactions')
            .where({ user_id: req.user.id, type: 'expense' })
            .whereBetween('date', [startDate, endDate])
            .sum('amount as total')
            .first();

        // Get total balance (all time)
        const allIncome = await db('transactions')
            .where({ user_id: req.user.id, type: 'income' })
            .sum('amount as total')
            .first();

        const allExpense = await db('transactions')
            .where({ user_id: req.user.id, type: 'expense' })
            .sum('amount as total')
            .first();

        res.json({
            success: true,
            data: {
                startDate,
                endDate,
                income: parseFloat(income.total) || 0,
                expense: parseFloat(expense.total) || 0,
                net: (parseFloat(income.total) || 0) - (parseFloat(expense.total) || 0),
                balance: (parseFloat(allIncome.total) || 0) - (parseFloat(allExpense.total) || 0)
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get spending by category
exports.getByCategory = async (req, res, next) => {
    try {
        const { startDate: qStartDate, endDate: qEndDate, month, year, type = 'expense' } = req.query;
        let startDate, endDate;

        if (qStartDate && qEndDate) {
            startDate = qStartDate;
            endDate = qEndDate;
        } else {
            const now = new Date();
            const targetMonth = parseInt(month) || now.getMonth() + 1;
            const targetYear = parseInt(year) || now.getFullYear();
            startDate = `${targetYear}-${String(targetMonth).padStart(2, '0')}-01`;
            const lastDay = new Date(targetYear, targetMonth, 0).getDate();
            endDate = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${lastDay}`;
        }

        const data = await db('transactions as t')
            .join('categories as c', 't.category_id', 'c.id')
            .where({ 't.user_id': req.user.id, 't.type': type })
            .whereBetween('t.date', [startDate, endDate])
            .groupBy('t.category_id')
            .select(
                'c.id',
                'c.name',
                'c.icon',
                'c.color'
            )
            .sum('t.amount as amount')
            .orderBy('amount', 'desc');

        // Calculate percentages
        const total = data.reduce((sum, item) => sum + parseFloat(item.amount), 0);
        const dataWithPercentage = data.map(item => ({
            ...item,
            amount: parseFloat(item.amount),
            percentage: total > 0 ? Math.round((parseFloat(item.amount) / total) * 100) : 0
        }));

        res.json({
            success: true,
            data: {
                startDate,
                endDate,
                type,
                total,
                categories: dataWithPercentage
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get trend data (last 6 months)
exports.getTrend = async (req, res, next) => {
    try {
        const now = new Date();
        const months = [];

        // Get last 6 months
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push({
                month: date.getMonth() + 1,
                year: date.getFullYear(),
                label: date.toLocaleDateString('id-ID', { month: 'short' })
            });
        }

        const trendData = await Promise.all(months.map(async (m) => {
            const startDate = `${m.year}-${String(m.month).padStart(2, '0')}-01`;
            const endDate = `${m.year}-${String(m.month).padStart(2, '0')}-31`;

            const income = await db('transactions')
                .where({ user_id: req.user.id, type: 'income' })
                .whereBetween('date', [startDate, endDate])
                .sum('amount as total')
                .first();

            const expense = await db('transactions')
                .where({ user_id: req.user.id, type: 'expense' })
                .whereBetween('date', [startDate, endDate])
                .sum('amount as total')
                .first();

            return {
                month: m.month,
                year: m.year,
                label: m.label,
                income: parseFloat(income.total) || 0,
                expense: parseFloat(expense.total) || 0
            };
        }));

        res.json({
            success: true,
            data: trendData
        });
    } catch (error) {
        next(error);
    }
};
