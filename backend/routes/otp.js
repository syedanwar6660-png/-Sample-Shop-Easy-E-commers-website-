import express from 'express';
import otpService from '../services/otpService.js';
import emailService from '../services/emailService.js';
import {
    validateEmail,
    validatePhone,
    validateOTP,
    handleValidationErrors
} from '../middlewares/validation.js';

const router = express.Router();

/**
 * POST /api/otp/send-email
 * Send OTP to email address
 */
router.post('/send-email', validateEmail, handleValidationErrors, async (req, res) => {
    try {
        const { email, name } = req.body;

        // Generate OTP
        const otp = otpService.generateOTP();

        // Store OTP
        otpService.storeOTP(email, otp);

        // Send OTP via email
        await emailService.sendOTPEmail(email, otp, name || 'User');

        res.json({
            success: true,
            message: 'Verification code sent to your email',
            expiresIn: parseInt(process.env.OTP_EXPIRY_MINUTES || '5') * 60 // in seconds
        });
    } catch (error) {
        console.error('Error in send-email:', error);
        res.status(error.status || 500).json({
            success: false,
            message: error.message || 'Failed to send OTP'
        });
    }
});

/**
 * POST /api/otp/send-phone
 * Send OTP to phone number (SMS)
 * Note: Requires Twilio or similar SMS service
 */
router.post('/send-phone', validatePhone, handleValidationErrors, async (req, res) => {
    try {
        const { phone, name } = req.body;

        // Generate OTP
        const otp = otpService.generateOTP();

        // Store OTP
        otpService.storeOTP(phone, otp);

        // In production, send via Twilio/AWS SNS
        // For now, just log it
        console.log(`[DEV] SMS OTP for ${phone}: ${otp}`);

        res.json({
            success: true,
            message: 'Verification code sent to your phone',
            expiresIn: parseInt(process.env.OTP_EXPIRY_MINUTES || '5') * 60, // in seconds
            // In development, return OTP for testing
            ...(process.env.NODE_ENV === 'development' && { otp })
        });
    } catch (error) {
        console.error('Error in send-phone:', error);
        res.status(error.status || 500).json({
            success: false,
            message: error.message || 'Failed to send OTP'
        });
    }
});

/**
 * POST /api/otp/verify
 * Verify OTP
 */
router.post('/verify', validateOTP, handleValidationErrors, async (req, res) => {
    try {
        const { identifier, otp } = req.body; // identifier is email or phone

        // Verify OTP
        const result = otpService.verifyOTP(identifier, otp);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: result.message,
                attemptsRemaining: result.attemptsRemaining
            });
        }

        res.json({
            success: true,
            message: 'OTP verified successfully'
        });
    } catch (error) {
        console.error('Error in verify:', error);
        res.status(error.status || 500).json({
            success: false,
            message: error.message || 'Verification failed'
        });
    }
});

/**
 * POST /api/otp/resend
 * Resend OTP
 */
router.post('/resend', validateEmail, handleValidationErrors, async (req, res) => {
    try {
        const { email, name } = req.body;

        // Clear previous OTP
        otpService.clearOTP(email);

        // Generate new OTP
        const otp = otpService.generateOTP();

        // Store OTP
        otpService.storeOTP(email, otp);

        // Send OTP via email
        await emailService.sendOTPEmail(email, otp, name || 'User');

        res.json({
            success: true,
            message: 'New verification code sent to your email',
            expiresIn: parseInt(process.env.OTP_EXPIRY_MINUTES || '5') * 60
        });
    } catch (error) {
        console.error('Error in resend:', error);
        res.status(error.status || 500).json({
            success: false,
            message: error.message || 'Failed to resend OTP'
        });
    }
});

/**
 * GET /api/otp/debug
 * Debug endpoint - get OTP data (development only)
 */
router.get('/debug', (req, res) => {
    if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({
            success: false,
            message: 'This endpoint is only available in development mode'
        });
    }

    const { identifier } = req.query;
    const otpData = otpService.getOTPData(identifier);

    res.json({
        success: true,
        data: otpData ? {
            otp: otpData.otp,
            createdAt: new Date(otpData.createdAt).toLocaleString(),
            expiresAt: new Date(otpData.expiresAt).toLocaleString(),
            attempts: otpData.attempts,
            verified: otpData.verified
        } : null
    });
});

export default router;
