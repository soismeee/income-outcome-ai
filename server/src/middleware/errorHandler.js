const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    // Validation errors
    if (err.array && typeof err.array === 'function') {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: err.array()
        });
    }

    // Database errors
    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            success: false,
            message: 'Data sudah ada'
        });
    }

    // Default error
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Terjadi kesalahan server';

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

module.exports = errorHandler;
