# LEXOVA — Full-Stack Legal Services Platform

> A complete Rocket Lawyer replica built with React, Node.js, MongoDB, Stripe, Socket.IO, and OpenAI GPT-4.

---

## 🏗️ Architecture Overview

```
lexova/
├── frontend/          # React 18 SPA
│   ├── src/
│   │   ├── pages/     # 35+ pages (dashboard, admin, lawyer, public)
│   │   ├── components/# Shared components (Navbar, DashboardLayout)
│   │   ├── context/   # Auth context
│   │   ├── utils/     # API client (axios)
│   │   └── styles/    # Global CSS design system
│   └── public/        # index.html, assets
│
├── backend/           # Node.js / Express API
│   ├── src/
│   │   ├── controllers/  # Auth, Documents, E-Sign, AI, Payments, Admin
│   │   ├── models/       # Mongoose schemas (User, Document, Lawyer, etc.)
│   │   ├── routes/       # Express routers
│   │   ├── middleware/   # JWT auth, error handler
│   │   └── services/     # Email, PDF, S3, Socket.IO
│   └── .env           # Environment variables
│
└── docker-compose.yml # Full stack Docker deployment
```

---

## ✨ Features

| Feature | Details |
|---|---|
| **Dynamic Document Generator** | 500+ templates with conditional field logic, Handlebars compilation, PDF export |
| **E-Signature System** | Multi-party signing, sequential order, draw/type/upload modes, full audit trail |
| **Lawyer Marketplace** | Search by specialization/state/rate, verified profiles, ratings, availability |
| **Booking System** | Video/phone/in-person consultations with calendar, reminders, payments |
| **Real-time Chat** | Socket.IO powered messaging between clients and lawyers |
| **AI Legal Assistant** | GPT-4 powered Q&A, document analysis, smart document suggestions |
| **Business Registration** | LLC, Corp, S-Corp, Partnership formation with compliance tracking |
| **Subscription Plans** | Free/Basic/Pro/Enterprise with Stripe billing, webhooks, usage limits |
| **Secure Document Storage** | AWS S3 with AES-256 encryption, signed URLs, granular sharing |
| **Admin Dashboard** | Full CRUD for users/lawyers/templates, revenue charts, system health |
| **Multi-role Auth** | Client / Lawyer / Admin with JWT, email verification, password reset |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6+ (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/your-org/lexova.git
cd lexova

# Backend
cd backend && npm install
cp .env.example .env   # Fill in your API keys

# Frontend
cd ../frontend && npm install
cp .env.example .env   # Set REACT_APP_STRIPE_PUBLISHABLE_KEY
```

### 2. Configure Environment

Edit `backend/.env`:
```
MONGODB_URI=mongodb://localhost:27017/lexova
JWT_SECRET=your_32_char_secret_here
STRIPE_SECRET_KEY=sk_test_...
OPENAI_API_KEY=sk-...
SMTP_USER=your@email.com
SMTP_PASS=your_app_password
```

### 3. Run Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend && npm run dev

# Terminal 2 — Frontend (port 3000)
cd frontend && npm start
```

Visit **http://localhost:3000**

---

## 🐳 Docker Deployment

```bash
# Copy and fill env
cp backend/.env.example .env

# Build and start all services
docker-compose up --build -d

# Services:
# Frontend  → http://localhost:3000
# Backend   → http://localhost:5000
# MongoDB   → localhost:27017
# Nginx     → http://localhost:80
```

---

## 🗝️ Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@lexova.com | Admin@Lexova2025! |
| Client | client@test.com | Test1234! |
| Lawyer | lawyer@test.com | Test1234! |

---

## 📡 API Reference

### Authentication
```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login
GET    /api/auth/me                Get current user
PUT    /api/auth/update-profile    Update profile
POST   /api/auth/forgot-password   Request reset email
PUT    /api/auth/reset-password/:token   Reset password
GET    /api/auth/verify-email/:token     Verify email
```

### Documents
```
GET    /api/documents              List user's documents
POST   /api/documents              Create document
GET    /api/documents/:id          Get document
PUT    /api/documents/:id          Update document
DELETE /api/documents/:id          Delete document
GET    /api/documents/:id/export-pdf  Export as PDF
POST   /api/documents/:id/share    Share with email
```

### E-Signatures
```
POST   /api/esign/:id/send         Send for signature
GET    /api/esign/sign/:id/:token  Get signing document (public)
POST   /api/esign/sign/:id/:token  Submit signature (public)
POST   /api/esign/decline/:id/:token  Decline (public)
GET    /api/esign/:id/audit-trail  Get full audit trail
```

### Lawyers
```
GET    /api/lawyers                List/search lawyers
GET    /api/lawyers/:id            Lawyer profile
GET    /api/lawyers/:id/availability  Check availability
POST   /api/lawyers/profile        Create lawyer profile
PUT    /api/lawyers/profile        Update profile
```

### Bookings
```
GET    /api/bookings               List bookings
POST   /api/bookings               Create booking
GET    /api/bookings/:id           Get booking
PUT    /api/bookings/:id/status    Update status
```

### Payments
```
GET    /api/payments/plans         Get subscription plans
POST   /api/payments/subscribe     Subscribe to plan
POST   /api/payments/cancel        Cancel subscription
POST   /api/payments/payment-intent  Create payment intent
POST   /api/payments/webhook       Stripe webhook handler
GET    /api/payments/history       Payment history
```

### AI Assistant
```
POST   /api/ai/chat                Chat with AI
POST   /api/ai/analyze             Analyze document
POST   /api/ai/suggest-documents   Get document suggestions
GET    /api/ai/legal-info          Get legal information
```

### Business Registration
```
GET    /api/business               List user's businesses
POST   /api/business               Register business
GET    /api/business/:id           Get business
PUT    /api/business/:id           Update business
```

### Admin (requires admin role)
```
GET    /api/admin/dashboard        Dashboard stats
GET    /api/admin/users            List all users
PUT    /api/admin/users/:id/block  Block/unblock user
PUT    /api/admin/lawyers/:id/verify  Verify lawyer
GET    /api/admin/revenue          Revenue analytics
```

---

## 💳 Stripe Setup

1. Create account at https://stripe.com
2. Get test keys from Dashboard → Developers → API keys
3. Create products/prices for each plan
4. Set up webhook at Dashboard → Developers → Webhooks:
   - URL: `https://your-domain.com/api/payments/webhook`
   - Events: `invoice.payment_succeeded`, `invoice.payment_failed`, `customer.subscription.deleted`

---

## 🔐 Security Features

- JWT tokens with 7-day expiry
- bcrypt password hashing (12 rounds)
- Rate limiting (100 req/15min)
- Helmet.js security headers
- Input validation with Joi
- AES-256 document encryption
- HTTPS-only in production
- CORS whitelist

---

## 🛠️ Tech Stack

**Frontend:** React 18, React Router 6, Axios, Recharts, Socket.IO Client, React Hot Toast, Framer Motion

**Backend:** Node.js, Express 4, MongoDB/Mongoose, JWT, bcryptjs, Socket.IO, Stripe SDK, OpenAI SDK, Nodemailer, PDFKit, AWS SDK, Multer

**Infrastructure:** Docker, Nginx, MongoDB, AWS S3

---

## 📁 Key Files

| File | Purpose |
|---|---|
| `backend/src/server.js` | Express app + Socket.IO init |
| `backend/src/models/User.js` | User schema with subscription |
| `backend/src/models/Document.js` | Document with e-sign & audit trail |
| `backend/src/controllers/esignController.js` | Full e-signature flow |
| `backend/src/controllers/aiController.js` | GPT-4 integration |
| `backend/src/controllers/paymentController.js` | Stripe billing |
| `frontend/src/App.js` | Routes + auth guards |
| `frontend/src/context/AuthContext.js` | Global auth state |
| `frontend/src/utils/api.js` | All API calls |
| `frontend/src/styles/globals.css` | Full design system |

---

## 📄 License

MIT License — Free to use and modify.

Built with ❤️ as a full-stack legal platform demonstration.
