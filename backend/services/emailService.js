import sgMail from '@sendgrid/mail';
import dotenv from 'dotenv';

dotenv.config();

// Set SendGrid API Key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

/**
 * Email Service - Handles all email communications
 */
class EmailService {
    /**
     * Send OTP via Email
     * @param {string} email - Recipient email
     * @param {string} otp - OTP code
     * @param {string} name - Recipient name
     * @returns {Promise<boolean>}
     */
    static async sendOTPEmail(email, otp, name = 'User') {
        try {
            const msg = {
                to: email,
                from: process.env.SENDGRID_FROM_EMAIL,
                fromName: process.env.OTP_EMAIL_FROM_NAME || 'ShopEasy Team',
                subject: process.env.OTP_EMAIL_SUBJECT || 'ShopEasy - Your Verification Code',
                html: this.getOTPEmailTemplate(otp, name),
                text: `Your ShopEasy verification code is: ${otp}. This code expires in 5 minutes.`
            };

            await sgMail.send(msg);
            console.log(`✓ OTP email sent successfully to ${email}`);
            return true;
        } catch (error) {
            console.error('✗ Failed to send OTP email:', error);
            throw {
                status: 500,
                message: 'Failed to send verification email. Please try again.'
            };
        }
    }

    /**
     * Send Welcome Email
     * @param {string} email - Recipient email
     * @param {string} name - Recipient name
     * @returns {Promise<boolean>}
     */
    static async sendWelcomeEmail(email, name = 'User') {
        try {
            const msg = {
                to: email,
                from: process.env.SENDGRID_FROM_EMAIL,
                fromName: process.env.OTP_EMAIL_FROM_NAME || 'ShopEasy Team',
                subject: 'Welcome to ShopEasy!',
                html: this.getWelcomeEmailTemplate(name),
                text: `Welcome to ShopEasy, ${name}! Your account has been successfully created.`
            };

            await sgMail.send(msg);
            console.log(`✓ Welcome email sent to ${email}`);
            return true;
        } catch (error) {
            console.error('✗ Failed to send welcome email:', error);
            // Don't throw - welcome email failure shouldn't block user registration
            return false;
        }
    }

    /**
     * Send Password Reset Email
     * @param {string} email - Recipient email
     * @param {string} resetLink - Reset link
     * @param {string} name - Recipient name
     * @returns {Promise<boolean>}
     */
    static async sendPasswordResetEmail(email, resetLink, name = 'User') {
        try {
            const msg = {
                to: email,
                from: process.env.SENDGRID_FROM_EMAIL,
                fromName: process.env.OTP_EMAIL_FROM_NAME || 'ShopEasy Team',
                subject: 'Password Reset Request - ShopEasy',
                html: this.getPasswordResetEmailTemplate(resetLink, name),
                text: `Click this link to reset your password: ${resetLink}`
            };

            await sgMail.send(msg);
            console.log(`✓ Password reset email sent to ${email}`);
            return true;
        } catch (error) {
            console.error('✗ Failed to send password reset email:', error);
            throw {
                status: 500,
                message: 'Failed to send password reset email.'
            };
        }
    }

    /**
     * Get OTP Email HTML Template
     */
    static getOTPEmailTemplate(otp, name) {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fb; }
                    .container { max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
                    .header { background: linear-gradient(135deg, #3a86ff, #8338ec); color: white; padding: 40px 20px; text-align: center; }
                    .header h1 { margin: 0; font-size: 28px; }
                    .content { padding: 40px 20px; }
                    .otp-box { background-color: #f0f4ff; border-left: 4px solid #3a86ff; padding: 20px; border-radius: 4px; text-align: center; margin: 30px 0; }
                    .otp-code { font-size: 36px; font-weight: bold; color: #3a86ff; letter-spacing: 8px; }
                    .expiry { color: #6c757d; font-size: 14px; margin-top: 15px; }
                    .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #6c757d; font-size: 12px; border-top: 1px solid #e9ecef; }
                    .warning { background-color: #fff3cd; border-left: 4px solid #ffbe0b; padding: 15px; border-radius: 4px; margin: 20px 0; color: #856404; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔐 Verify Your Email</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${name},</p>
                        <p>Thank you for registering with ShopEasy! To secure your account, please verify your email address using the code below:</p>
                        
                        <div class="otp-box">
                            <p style="margin: 0 0 10px 0; color: #6c757d;">Your Verification Code:</p>
                            <div class="otp-code">${otp}</div>
                            <div class="expiry">This code expires in 5 minutes</div>
                        </div>

                        <div class="warning">
                            <strong>⚠️ Security Notice:</strong> Never share this code with anyone. ShopEasy team will never ask for this code.
                        </div>

                        <p>If you didn't request this verification code, please ignore this email.</p>
                        <p>Best regards,<br><strong>The ShopEasy Team</strong></p>
                    </div>
                    <div class="footer">
                        <p>© 2026 ShopEasy. All rights reserved.</p>
                        <p>This is an automated email. Please do not reply to this email.</p>
                    </div>
                </div>
            </body>
            </html>
        `;
    }

    /**
     * Get Welcome Email HTML Template
     */
    static getWelcomeEmailTemplate(name) {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fb; }
                    .container { max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
                    .header { background: linear-gradient(135deg, #3a86ff, #8338ec); color: white; padding: 40px 20px; text-align: center; }
                    .header h1 { margin: 0; font-size: 28px; }
                    .content { padding: 40px 20px; }
                    .btn { display: inline-block; background-color: #3a86ff; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 20px 0; }
                    .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #6c757d; font-size: 12px; border-top: 1px solid #e9ecef; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎉 Welcome to ShopEasy!</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${name},</p>
                        <p>Your account has been successfully created! Welcome to our secure e-commerce platform.</p>
                        
                        <p>With ShopEasy, you can:</p>
                        <ul>
                            <li>Shop securely with encrypted transactions</li>
                            <li>Track your orders in real-time</li>
                            <li>Save your favorite products</li>
                            <li>Enjoy exclusive deals and discounts</li>
                        </ul>

                        <p>Start shopping now and enjoy a 10% discount on your first purchase using code: <strong>WELCOME10</strong></p>

                        <p>Best regards,<br><strong>The ShopEasy Team</strong></p>
                    </div>
                    <div class="footer">
                        <p>© 2026 ShopEasy. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `;
    }

    /**
     * Get Password Reset Email HTML Template
     */
    static getPasswordResetEmailTemplate(resetLink, name) {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f7fb; }
                    .container { max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
                    .header { background: linear-gradient(135deg, #3a86ff, #8338ec); color: white; padding: 40px 20px; text-align: center; }
                    .content { padding: 40px 20px; }
                    .btn { display: inline-block; background-color: #3a86ff; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: 600; }
                    .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #6c757d; font-size: 12px; border-top: 1px solid #e9ecef; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔑 Password Reset Request</h1>
                    </div>
                    <div class="content">
                        <p>Hi ${name},</p>
                        <p>We received a request to reset your ShopEasy password. Click the link below to create a new password:</p>
                        <p><a href="${resetLink}" class="btn">Reset Password</a></p>
                        <p>This link expires in 24 hours.</p>
                        <p>If you didn't request this, please ignore this email.</p>
                    </div>
                    <div class="footer">
                        <p>© 2026 ShopEasy. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `;
    }
}

export default EmailService;
