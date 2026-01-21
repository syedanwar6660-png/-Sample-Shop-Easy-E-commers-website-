import express from 'express';
import userService from '../services/userService.js';
import otpService from '../services/otpService.js';
import emailService from '../services/emailService.js';
import {
    validateEmail,
    validatePhone,
    validatePassword,
    validateName,
    validateOTP,
    handleValidationErrors
} from '../middlewares/validation.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post(
    '/register',
    [
        validateName,
        validateEmail,
        validatePhone,
        validatePassword,
        handleValidationErrors
    ],
    async (req, res) => {
        try {
            const { name, email, phone, password } = req.body;

            // Check if email is verified via OTP
            if (!otpService.isEmailVerified(email)) {
                return res.status(400).json({
                    success: false,
                    message: 'Please verify your email with OTP first'
                });
            }

            // Create user
            const user = await userService.createUser({
                name,
                email,
                phone,
                password
            });

            // Mark email as verified
            userService.verifyEmail(email);

            // Generate JWT token
            const token = userService.generateToken(user.id, user.email);

            // Clear OTP
            otpService.clearOTP(email);

            // Send welcome email
            emailService.sendWelcomeEmail(email, name).catch(err => {
                console.error('Welcome email failed:', err);
            });

            res.status(201).json({
                success: true,
                message: 'Registration successful',
                user,
                token
            });
        } catch (error) {
            console.error('Error in register:', error);
            res.status(error.status || 500).json({
                success: false,
                message: error.message || 'Registration failed'
            });
        }
    }
);

/**
 * POST /api/auth/login
 * Login user
 */
router.post(
    '/login',
    [validateEmail, validatePassword, handleValidationErrors],
    async (req, res) => {
        try {
            const { email, password } = req.body;

            // Authenticate user
            const { user, token } = await userService.authenticateUser(email, password);

            res.json({
                success: true,
                message: 'Login successful',
                user,
                token
            });
        } catch (error) {
            console.error('Error in login:', error);
            res.status(error.status || 500).json({
                success: false,
                message: error.message || 'Login failed'
            });
        }
    }
);

/**
 * POST /api/auth/verify-token
 * Verify JWT token
 */
router.post('/verify-token', verifyToken, (req, res) => {
    res.json({
        success: true,
        message: 'Token is valid',
        user: req.user
    });
});

/**
 * POST /api/auth/verify-email-otp
 * Verify email with OTP
 */
router.post('/verify-email-otp', [validateEmail, validateOTP, handleValidationErrors], (req, res) => {
    try {
        const { email, otp } = req.body;

        const result = otpService.verifyOTP(email, otp);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: result.message,
                attemptsRemaining: result.attemptsRemaining
            });
        }

        res.json({
            success: true,
            message: 'Email verified successfully'
        });
    } catch (error) {
        console.error('Error in verify-email-otp:', error);
        res.status(error.status || 500).json({
            success: false,
            message: error.message || 'Verification failed'
        });
    }
});

/**
 * POST /api/auth/verify-phone-otp
 * Verify phone with OTP
 */
router.post('/verify-phone-otp', [validatePhone, validateOTP, handleValidationErrors], (req, res) => {
    try {
        const { phone, otp } = req.body;

        const result = otpService.verifyOTP(phone, otp);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: result.message,
                attemptsRemaining: result.attemptsRemaining
            });
        }

        userService.verifyPhone(phone);

        res.json({
            success: true,
            message: 'Phone verified successfully'
        });
    } catch (error) {
        console.error('Error in verify-phone-otp:', error);
        res.status(error.status || 500).json({
            success: false,
            message: error.message || 'Verification failed'
        });
    }
});

export default router;
