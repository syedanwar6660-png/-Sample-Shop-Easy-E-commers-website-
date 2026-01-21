import dotenv from 'dotenv';

dotenv.config();

/**
 * OTP Service - Handles OTP generation, storage, and verification
 * In production, use Redis for better performance and data persistence
 */
class OTPService {
    constructor() {
        // In-memory storage (replace with Redis in production)
        this.otpStore = new Map();
        this.userOtpAttempts = new Map();
    }

    /**
     * Generate a random 6-digit OTP
     */
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    /**
     * Store OTP in memory with timestamp
     */
    storeOTP(email, otp) {
        const expiryMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES || '5');
        const expiryTime = Date.now() + (expiryMinutes * 60 * 1000);

        this.otpStore.set(email, {
            otp,
            createdAt: Date.now(),
            expiresAt: expiryTime,
            attempts: 0,
            verified: false
        });

        console.log(`✓ OTP stored for ${email}, expires at ${new Date(expiryTime).toLocaleTimeString()}`);
    }

    /**
     * Verify OTP for a given email
     */
    verifyOTP(email, otp) {
        if (!this.otpStore.has(email)) {
            return {
                success: false,
                message: 'OTP not found. Please request a new one.'
            };
        }

        const storedData = this.otpStore.get(email);

        // Check if OTP has expired
        if (Date.now() > storedData.expiresAt) {
            this.otpStore.delete(email);
            return {
                success: false,
                message: 'OTP has expired. Please request a new one.'
            };
        }

        // Check max attempts
        const maxAttempts = parseInt(process.env.OTP_MAX_ATTEMPTS || '3');
        if (storedData.attempts >= maxAttempts) {
            this.otpStore.delete(email);
            return {
                success: false,
                message: `Maximum verification attempts exceeded. Please request a new OTP.`
            };
        }

        // Increment attempts
        storedData.attempts++;

        // Check if OTP matches
        if (storedData.otp === otp) {
            storedData.verified = true;
            return {
                success: true,
                message: 'OTP verified successfully'
            };
        }

        return {
            success: false,
            message: `Invalid OTP. ${maxAttempts - storedData.attempts} attempts remaining.`,
            attemptsRemaining: maxAttempts - storedData.attempts
        };
    }

    /**
     * Check if email is already verified via OTP
     */
    isEmailVerified(email) {
        if (!this.otpStore.has(email)) {
            return false;
        }
        return this.otpStore.get(email).verified;
    }

    /**
     * Clear OTP for an email (after successful registration)
     */
    clearOTP(email) {
        this.otpStore.delete(email);
    }

    /**
     * Get OTP data (for debugging - remove in production)
     */
    getOTPData(email) {
        if (process.env.NODE_ENV !== 'development') {
            return null;
        }
        return this.otpStore.get(email) || null;
    }

    /**
     * Clean up expired OTPs (run periodically)
     */
    cleanupExpiredOTPs() {
        const now = Date.now();
        let cleaned = 0;

        for (const [email, data] of this.otpStore.entries()) {
            if (now > data.expiresAt) {
                this.otpStore.delete(email);
                cleaned++;
            }
        }

        if (cleaned > 0) {
            console.log(`✓ Cleaned up ${cleaned} expired OTPs`);
        }
    }
}

// Create singleton instance
const otpService = new OTPService();

// Clean up expired OTPs every 5 minutes
setInterval(() => {
    otpService.cleanupExpiredOTPs();
}, 5 * 60 * 1000);

export default otpService;
