const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

// Register
exports.register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Check if email already exists
        const existingUser = await db('users').where('email', email).first();
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email sudah terdaftar'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const [userId] = await db('users').insert({
            name,
            email,
            password: hashedPassword
        });

        // Generate token
        const token = jwt.sign(
            { userId },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'Registrasi berhasil',
            data: {
                user: { id: userId, name, email },
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

// Login
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await db('users').where('email', email).first();
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Email atau password salah'
            });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Email atau password salah'
            });
        }

        // Generate token
        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            success: true,
            message: 'Login berhasil',
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                },
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get current user
exports.me = async (req, res, next) => {
    try {
        res.json({
            success: true,
            data: {
                user: req.user
            }
        });
    } catch (error) {
        next(error);
    }
};

// Logout (client-side token removal, but we can invalidate on server if needed)
exports.logout = async (req, res, next) => {
    try {
        // For now, just return success
        // In production, you might want to blacklist the token
        res.json({
            success: true,
            message: 'Logout berhasil'
        });
    } catch (error) {
        next(error);
    }
};

// Update Profile
exports.updateProfile = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        const userId = req.user.id;

        // Check if email is being changed and if it exists
        if (email) {
            const existingUser = await db('users')
                .where('email', email)
                .whereNot('id', userId)
                .first();

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'Email sudah digunakan oleh pengguna lain'
                });
            }
        }

        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        await db('users')
            .where('id', userId)
            .update(updateData);

        // Fetch updated user
        const updatedUser = await db('users')
            .where('id', userId)
            .select('id', 'name', 'email') // Exclude password
            .first();

        res.json({
            success: true,
            message: 'Profil berhasil diperbarui',
            data: {
                user: updatedUser
            }
        });
    } catch (error) {
        next(error);
    }
};
