import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

/**
 * User Service - Handles user data and authentication
 * In production, use a proper database like MongoDB
 */
class UserService {
    constructor() {
        // In-memory storage (replace with database in production)
        this.users = new Map();
    }

    /**
     * Create a new user
     */
    async createUser(userData) {
        const { email, phone, password, name } = userData;

        // Check if user already exists
        if (this.getUserByEmail(email)) {
            throw {
                status: 400,
                message: 'Email already registered'
            };
        }

        if (this.getUserByPhone(phone)) {
            throw {
                status: 400,
                message: 'Phone number already registered'
            };
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = {
            id: this.generateUserID(),
            email,
            phone,
            name,
            password: hashedPassword,
            emailVerified: false,
            phoneVerified: false,
            createdAt: new Date(),
            lastLogin: null
        };

        this.users.set(email, user);
        console.log(`✓ User created: ${email}`);

        return this.sanitizeUser(user);
    }

    /**
     * Get user by email
     */
    getUserByEmail(email) {
        return this.users.get(email);
    }

    /**
     * Get user by phone
     */
    getUserByPhone(phone) {
        for (const user of this.users.values()) {
            if (user.phone === phone) {
                return user;
            }
        }
        return null;
    }

    /**
     * Authenticate user (login)
     */
    async authenticateUser(email, password) {
        const user = this.getUserByEmail(email);

        if (!user) {
            throw {
                status: 401,
                message: 'Invalid email or password'
            };
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            throw {
                status: 401,
                message: 'Invalid email or password'
            };
        }

        // Update last login
        user.lastLogin = new Date();

        // Generate JWT token
        const token = this.generateToken(user.id, user.email);

        return {
            user: this.sanitizeUser(user),
            token
        };
    }

    /**
     * Mark email as verified
     */
    verifyEmail(email) {
        const user = this.getUserByEmail(email);
        if (user) {
            user.emailVerified = true;
            console.log(`✓ Email verified: ${email}`);
            return true;
        }
        return false;
    }

    /**
     * Mark phone as verified
     */
    verifyPhone(phone) {
        const user = this.getUserByPhone(phone);
        if (user) {
            user.phoneVerified = true;
            console.log(`✓ Phone verified: ${phone}`);
            return true;
        }
        return false;
    }

    /**
     * Generate JWT token
     */
    generateToken(userId, email) {
        return jwt.sign(
            { userId, email },
            process.env.JWT_SECRET || 'your_secret_key',
            { expiresIn: process.env.JWT_EXPIRY || '7d' }
        );
    }

    /**
     * Verify JWT token
     */
    verifyToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key');
        } catch (error) {
            throw {
                status: 401,
                message: 'Invalid or expired token'
            };
        }
    }

    /**
     * Generate unique user ID
     */
    generateUserID() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Remove sensitive data before sending user info to client
     */
    sanitizeUser(user) {
        const { password, ...sanitized } = user;
        return sanitized;
    }
}

export default new UserService();
