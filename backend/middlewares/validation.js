import { body, validationResult } from 'express-validator';

/**
 * Validation middleware for email
 */
export const validateEmail = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address')
        .isLength({ max: 255 })
        .withMessage('Email must not exceed 255 characters')
];

/**
 * Validation middleware for phone number (Indian +91)
 */
export const validatePhone = [
    body('phone')
        .matches(/^\+91[6-9]\d{9}$/)
        .withMessage('Please provide a valid Indian phone number (e.g., +91 98765 43210)')
];

/**
 * Validation middleware for password
 */
export const validatePassword = [
    body('password')
        .isLength({ min: 12 })
        .withMessage('Password must be at least 12 characters long')
        .matches(/[A-Z]/)
        .withMessage('Password must contain at least one uppercase letter')
        .matches(/[a-z]/)
        .withMessage('Password must contain at least one lowercase letter')
        .matches(/\d/)
        .withMessage('Password must contain at least one number')
        .matches(/[!@#$%^&*(),.?":{}|<>]/)
        .withMessage('Password must contain at least one special character')
];

/**
 * Validation middleware for OTP
 */
export const validateOTP = [
    body('otp')
        .matches(/^\d{6}$/)
        .withMessage('OTP must be exactly 6 digits')
];

/**
 * Validation middleware for name
 */
export const validateName = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters')
        .matches(/^[a-zA-Z\s]+$/)
        .withMessage('Name can only contain letters and spaces')
];

/**
 * Middleware to handle validation errors
 */
export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(err => ({
                field: err.param,
                message: err.msg
            }))
        });
    }
    next();
};
