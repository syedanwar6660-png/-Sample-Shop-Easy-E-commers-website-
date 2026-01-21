# ShopEasy Backend API

A production-ready Node.js/Express backend for the ShopEasy e-commerce platform with OTP authentication via SendGrid email service.

## ✨ Features

- 🔐 **Secure Authentication** - JWT tokens with bcrypt password hashing
- 📧 **Email OTP** - SendGrid integration for email verification
- 📱 **Phone OTP** - Ready for Twilio/SMS integration
- 🛡️ **Security** - Helmet, CORS, rate limiting, input validation
- 🎯 **Rate Limiting** - Protection against brute force attacks
- ⚡ **Fast** - Express.js with optimized middleware
- 📊 **Error Handling** - Comprehensive error messages
- 🧪 **Testing Ready** - Debug endpoints for development

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ ([Download](https://nodejs.org/))
- npm (comes with Node.js)
- SendGrid account (free at [sendgrid.com](https://sendgrid.com/))

### Installation

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Run the setup script**

**On Windows:**
```bash
start.bat
```

**On Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```

3. **Manual Setup (Alternative)**
```bash
# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Edit .env with your SendGrid API key
# Then start the server:
npm run dev
```

## 📧 SendGrid Setup

### Get Free API Key

1. Go to [sendgrid.com](https://sendgrid.com/) → Sign Up
2. Complete registration
3. Go to Settings → API Keys
4. Click "Create API Key"
5. Copy the key (starts with `SG.`)
6. Add to `.env`:
```env
SENDGRID_API_KEY=SG.your_key_here
SENDGRID_FROM_EMAIL=your-verified-email@example.com
```

### Verify Sender Email

1. Login to SendGrid
2. Go to Settings → Sender Authentication
3. Click "Verify a Single Sender"
4. Enter your email and verify
5. Click the link in verification email

## 📝 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### OTP Service

**Send OTP to Email**
```http
POST /otp/send-email
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe"
}

Response: { success: true, message: "...", expiresIn: 300 }
```

**Verify OTP**
```http
POST /otp/verify
Content-Type: application/json

{
  "identifier": "user@example.com",
  "otp": "123456"
}
```

**Resend OTP**
```http
POST /otp/resend
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe"
}
```

#### Authentication

**Register**
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "user@example.com",
  "phone": "+91 98765 43210",
  "password": "SecurePass@123"
}
```

**Login**
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass@123"
}
```

**Verify Token**
```http
POST /auth/verify-token
Authorization: Bearer <token>
```

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    { "field": "email", "message": "Invalid email" }
  ]
}
```

## 🧪 Testing

### Using Postman/Thunder Client

1. **Send OTP**
   - POST `http://localhost:5000/api/otp/send-email`
   - JSON: `{ "email": "test@example.com", "name": "Test" }`

2. **Get OTP (Dev Mode)**
   - GET `http://localhost:5000/api/otp/debug?identifier=test@example.com`
   - Returns the actual OTP for testing

3. **Verify OTP**
   - POST `http://localhost:5000/api/otp/verify`
   - JSON: `{ "identifier": "test@example.com", "otp": "123456" }`

### Using cURL

```bash
# Send OTP
curl -X POST http://localhost:5000/api/otp/send-email \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User"}'

# Get OTP (development)
curl http://localhost:5000/api/otp/debug?identifier=test@example.com

# Verify OTP
curl -X POST http://localhost:5000/api/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"identifier":"test@example.com","otp":"123456"}'
```

## 🔗 Frontend Integration

In your frontend `index.html`, update the API calls:

```javascript
// Send OTP
async function sendOTP(email, name) {
  const response = await fetch('http://localhost:5000/api/otp/send-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name })
  });
  return response.json();
}

// Verify OTP
async function verifyOTP(identifier, otp) {
  const response = await fetch('http://localhost:5000/api/otp/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, otp })
  });
  return response.json();
}

// Register
async function register(name, email, phone, password) {
  const response = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, phone, password })
  });
  return response.json();
}
```

## 🔒 Security Features

- ✅ **Password Hashing** - bcrypt with 10 salt rounds
- ✅ **JWT Tokens** - Secure token-based auth
- ✅ **Rate Limiting** - 100 req/15min globally, 5 OTP/5min
- ✅ **Input Validation** - Using express-validator
- ✅ **CORS** - Restricted to frontend URL
- ✅ **Helmet** - Security headers
- ✅ **OTP Expiry** - 5 minutes by default
- ✅ **Max Attempts** - 3 attempts per OTP

## 📁 Project Structure

```
backend/
├── server.js                  # Express server
├── package.json              # Dependencies
├── .env.example              # Environment template
├── SETUP_GUIDE.md            # Detailed setup guide
├── start.bat / start.sh      # Quick start scripts
├── services/
│   ├── emailService.js       # SendGrid emails
│   ├── otpService.js         # OTP logic
│   └── userService.js        # User management
├── routes/
│   ├── auth.js               # Auth endpoints
│   └── otp.js                # OTP endpoints
└── middlewares/
    ├── auth.js               # JWT middleware
    └── validation.js         # Input validation
```

## 🛠️ Configuration

### Environment Variables (`.env`)

```env
# Server
PORT=5000
NODE_ENV=development

# SendGrid
SENDGRID_API_KEY=SG.your_api_key
SENDGRID_FROM_EMAIL=noreply@example.com

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRY=7d

# OTP
OTP_EXPIRY_MINUTES=5
OTP_MAX_ATTEMPTS=3

# CORS
FRONTEND_URL=http://localhost:3000
```

## 📊 Available Scripts

```bash
npm start          # Production mode
npm run dev        # Development mode (with nodemon)
```

## 🚀 Production Deployment

### Before Going Live

- [ ] Change `NODE_ENV` to `production`
- [ ] Use strong `JWT_SECRET` (32+ characters)
- [ ] Enable HTTPS/SSL
- [ ] Move to proper database (MongoDB)
- [ ] Setup Redis for session management
- [ ] Add request logging
- [ ] Setup error tracking (Sentry)
- [ ] Configure production email domain
- [ ] Enable 2FA
- [ ] Regular security audits

### Deploy to Heroku

```bash
heroku create shopeasy-backend
heroku config:set SENDGRID_API_KEY=SG.xxx
git push heroku main
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 5000 in use | Change PORT in .env or kill process |
| CORS error | Check FRONTEND_URL in .env |
| SendGrid error | Verify API key and sender email |
| OTP not received | Check spam, verify sender, check logs |
| Auth fails | Ensure email is verified first |

## 📚 Dependencies

- **express** - Web framework
- **cors** - Cross-origin requests
- **dotenv** - Environment variables
- **@sendgrid/mail** - Email service
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT tokens
- **express-validator** - Input validation
- **helmet** - Security headers
- **express-rate-limit** - Rate limiting
- **nodemon** - Development auto-reload

## 📞 Support & Resources

- [SendGrid Docs](https://sendgrid.com/docs/)
- [Express.js Guide](https://expressjs.com/)
- [Node.js Docs](https://nodejs.org/en/docs/)
- [JWT Info](https://jwt.io/)

## 📄 License

MIT

---

**Created:** January 20, 2026  
**Version:** 1.0.0  
**Maintenance:** Active
