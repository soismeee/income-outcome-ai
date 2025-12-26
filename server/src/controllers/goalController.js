const db = require('../config/database');

// Get all goals
exports.getAll = async (req, res, next) => {
    try {
        const goals = await db('goals')
            .where('user_id', req.user.id)
            .select('*')
            .orderBy('deadline', 'asc');

        res.json({
            success: true,
            data: goals
        });
    } catch (error) {
        next(error);
    }
};

// Get single goal
exports.getOne = async (req, res, next) => {
    try {
        const goal = await db('goals')
            .where({ id: req.params.id, user_id: req.user.id })
            .first();

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: 'Tujuan tidak ditemukan'
            });
        }

        res.json({
            success: true,
            data: goal
        });
    } catch (error) {
        next(error);
    }
};

// Create goal
exports.create = async (req, res, next) => {
    try {
        const { name, icon, color, target_amount, current_amount, deadline } = req.body;

        const [id] = await db('goals').insert({
            user_id: req.user.id,
            name,
            icon,
            color,
            target_amount,
            current_amount: current_amount || 0,
            deadline: deadline || null
        });

        const goal = await db('goals').where('id', id).first();

        res.status(201).json({
            success: true,
            message: 'Tujuan berhasil ditambahkan',
            data: goal
        });
    } catch (error) {
        next(error);
    }
};

// Update goal
exports.update = async (req, res, next) => {
    try {
        const { name, icon, color, target_amount, current_amount, deadline } = req.body;

        const existing = await db('goals')
            .where({ id: req.params.id, user_id: req.user.id })
            .first();

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Tujuan tidak ditemukan'
            });
        }

        await db('goals')
            .where('id', req.params.id)
            .update({
                name,
                icon,
                color,
                target_amount,
                current_amount,
                deadline: deadline || null
            });

        const goal = await db('goals').where('id', req.params.id).first();

        res.json({
            success: true,
            message: 'Tujuan berhasil diperbarui',
            data: goal
        });
    } catch (error) {
        next(error);
    }
};

// Add contribution to goal
exports.addContribution = async (req, res, next) => {
    try {
        const { amount } = req.body;

        const existing = await db('goals')
            .where({ id: req.params.id, user_id: req.user.id })
            .first();

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Tujuan tidak ditemukan'
            });
        }

        const newAmount = parseFloat(existing.current_amount) + parseFloat(amount);

        await db('goals')
            .where('id', req.params.id)
            .update({ current_amount: newAmount });

        const goal = await db('goals').where('id', req.params.id).first();

        res.json({
            success: true,
            message: 'Kontribusi berhasil ditambahkan',
            data: goal
        });
    } catch (error) {
        next(error);
    }
};

// Delete goal
exports.delete = async (req, res, next) => {
    try {
        const deleted = await db('goals')
            .where({ id: req.params.id, user_id: req.user.id })
            .del();

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Tujuan tidak ditemukan'
            });
        }

        res.json({
            success: true,
            message: 'Tujuan berhasil dihapus'
        });
    } catch (error) {
        next(error);
    }
};
