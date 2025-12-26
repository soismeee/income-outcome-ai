const jwt = require('jsonwebtoken');
const db = require('../config/database');

const auth = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Akses ditolak. Token tidak ditemukan.'
            });
        }

        const token = authHeader.split(' ')[1];

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from database
        const user = await db('users')
            .where('id', decoded.userId)
            .select('id', 'name', 'email')
            .first();

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User tidak ditemukan.'
            });
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token sudah kedaluwarsa.'
            });
        }

        return res.status(401).json({
            success: false,
            message: 'Token tidak valid.'
        });
    }
};

module.exports = auth;
