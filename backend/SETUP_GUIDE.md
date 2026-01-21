# ShopEasy Backend Setup Guide

## 📋 Overview

This backend provides:
- ✅ OTP generation and verification via email
- ✅ User registration and authentication
- ✅ JWT token-based security
- ✅ Email integration with SendGrid
- ✅ Input validation and rate limiting
- ✅ Security headers and CORS support

---

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Get SendGrid API Key

1. Go to https://sendgrid.com/
2. Click "Sign Up Free"
3. Complete registration
4. Go to Settings → API Keys
5. Create a new API key
6. Copy the key (save it securely!)

### Step 3: Setup Environment Variables

```bash
# Copy the example file
cp .env.example .env
```

Edit `.env` and add your SendGrid API key:

```env
PORT=5000
NODE_ENV=development

# SendGrid API Key (get from https://sendgrid.com/docs/for-developers/sending-email/api/)
SENDGRID_API_KEY=SG.your_actual_api_key_here
SENDGRID_FROM_EMAIL=your-email@example.com

FRONTEND_URL=http://localhost:3000
JWT_SECRET=your_super_secret_key_change_this_in_production
```

### Step 4: Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║   ShopEasy Backend Server Started      ║
║   Port: 5000                           ║
║   Environment: development             ║
║   Frontend: http://localhost:3000      ║
╚════════════════════════════════════════╝
```

---

## 📌 API Endpoints

### Authentication Endpoints

#### 1. Send OTP to Email
```
POST /api/otp/send-email
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe"
}

Response:
{
  "success": true,
  "message": "Verification code sent to your email",
  "expiresIn": 300
}
```

#### 2. Verify OTP
```
POST /api/otp/verify
Content-Type: application/json

{
  "identifier": "user@example.com",
  "otp": "123456"
}

Response:
{
  "success": true,
  "message": "OTP verified successfully"
}
```

#### 3. Register New User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "user@example.com",
  "phone": "+91 98765 43210",
  "password": "SecurePass@123"
}

Response:
{
  "success": true,
  "message": "Registration successful",
  "user": {
    "id": "user_1234567890",
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": true,
    "phoneVerified": false,
    "createdAt": "2026-01-20T10:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### 4. Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass@123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### 5. Resend OTP
```
POST /api/otp/resend
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe"
}
```

#### 6. Health Check
```
GET /api/health

Response:
{
  "status": "OK",
  "message": "ShopEasy Backend is running",
  "timestamp": "2026-01-20T10:00:00.000Z"
}
```

---

## 🧪 Testing with Postman/Thunder Client

### 1. Send OTP Email
- Method: POST
- URL: `http://localhost:5000/api/otp/send-email`
- Body (JSON):
```json
{
  "email": "test@example.com",
  "name": "Test User"
}
```

### 2. Get OTP (Development Mode)
- Method: GET
- URL: `http://localhost:5000/api/otp/debug?identifier=test@example.com`

### 3. Verify OTP
- Method: POST
- URL: `http://localhost:5000/api/otp/verify`
- Body (JSON):
```json
{
  "identifier": "test@example.com",
  "otp": "123456"
}
```

---

## 🔗 Integrate Frontend with Backend

Update your frontend `index.html` to call the backend API instead of using localStorage.

In the `ShopEasyApp` class, update methods:

```javascript
async verifyEmail() {
    const email = document.getElementById('register-email').value.trim();
    const name = document.getElementById('register-name').value.trim();
    
    try {
        const response = await fetch('http://localhost:5000/api/otp/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, name })
        });
        
        const data = await response.json();
        
        if (data.success) {
            this.state.verificationData.email = email;
            ToastModule.show('OTP sent to your email', 'success');
        } else {
            ToastModule.show(data.message, 'error');
        }
    } catch (error) {
        ToastModule.show('Failed to send OTP', 'error');
    }
}
```

---

## 📧 SendGrid Setup (Detailed)

### Create SendGrid Account
1. Visit https://sendgrid.com/
2. Click "Sign Up" or "Start Free"
3. Enter your details
4. Verify your email
5. Complete onboarding

### Create API Key
1. Login to SendGrid Dashboard
2. Go to **Settings** → **API Keys**
3. Click **Create API Key**
4. Give it a name: "ShopEasy Backend"
5. Select permissions: **Mail Send**
6. Click **Create & View**
7. Copy the key immediately (you won't see it again!)

### Verify Sender Email
1. Go to **Settings** → **Sender Authentication**
2. Click **Verify a Single Sender**
3. Enter your email and click **Create**
4. Check your email for verification link
5. Click the link to verify

### Add to .env
```env
SENDGRID_API_KEY=SG.your_copied_api_key_here
SENDGRID_FROM_EMAIL=verified-email@example.com
```

---

## 🔒 Security Best Practices

### Current Implementation
- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT token authentication
- ✅ Rate limiting (100 requests/15 min globally, 5 OTP requests/5 min)
- ✅ Input validation with express-validator
- ✅ Security headers with Helmet
- ✅ CORS protection
- ✅ HTTPS ready

### Production Checklist
- [ ] Use HTTPS (SSL/TLS certificate)
- [ ] Store sensitive data in environment variables
- [ ] Use strong JWT_SECRET (minimum 32 characters)
- [ ] Enable HTTPS-only cookies
- [ ] Use MongoDB instead of in-memory storage
- [ ] Implement Redis for session management
- [ ] Add request logging and monitoring
- [ ] Setup error tracking (Sentry)
- [ ] Implement API key rotation
- [ ] Add Two-Factor Authentication (2FA)

---

## 🐛 Troubleshooting

### SendGrid API Key Not Working
```
Error: Invalid SendGrid API key
```
**Solution:**
- Verify you copied the entire key correctly
- Make sure the key starts with `SG.`
- Create a new key if the old one is lost
- Check that the sender email is verified

### "Port 5000 already in use"
```bash
# Windows - Kill the process
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>

# Or change the port in .env
PORT=5001
```

### CORS Error in Frontend
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Solution:**
- Make sure `FRONTEND_URL` in `.env` matches your frontend URL
- For localhost development, use `http://localhost:3000` or the port your frontend is on

### OTP Email Not Received
- Check spam folder
- Verify SendGrid API key is correct
- Check SendGrid dashboard for failed sends
- Ensure sender email is verified in SendGrid

---

## 📚 File Structure

```
backend/
├── server.js                    # Main server file
├── package.json                 # Dependencies
├── .env.example                 # Environment template
├── .env                         # Environment variables (ignored by git)
├── services/
│   ├── emailService.js         # SendGrid email service
│   ├── otpService.js           # OTP generation & verification
│   └── userService.js          # User management
├── routes/
│   ├── auth.js                 # Authentication endpoints
│   └── otp.js                  # OTP endpoints
└── middlewares/
    ├── auth.js                 # JWT verification
    └── validation.js           # Input validation
```

---

## 🚀 Deployment

### Deploy to Heroku
```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create shopeasy-backend

# Set environment variables
heroku config:set SENDGRID_API_KEY=SG.xxx
heroku config:set JWT_SECRET=your_secret
heroku config:set NODE_ENV=production
heroku config:set FRONTEND_URL=https://yourdomain.com

# Deploy
git push heroku main
```

### Deploy to AWS/Azure/GCP
- Use their respective container services
- Or use their Node.js runtimes
- Make sure to set all environment variables in their dashboards

---

## 📞 Support

For SendGrid issues: https://support.sendgrid.com/  
For Node.js docs: https://nodejs.org/docs/  
For Express docs: https://expressjs.com/  

---

**Created:** January 20, 2026  
**Version:** 1.0.0
