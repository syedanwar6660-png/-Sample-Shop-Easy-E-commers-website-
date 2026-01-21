import userService from '../services/userService.js';

/**
 * Authentication middleware - Verify JWT token
 */
export const verifyToken = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }

        const decoded = userService.verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: error.message || 'Authentication failed'
        });
    }
};

/**
 * Optional token verification - doesn't fail if token is missing
 */
export const optionalVerifyToken = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (token) {
            const decoded = userService.verifyToken(token);
            req.user = decoded;
        }
    } catch (error) {
        // Ignore errors, token verification is optional
    }
    next();
};
