# Lexova Legal Platform - Development & Deployment Guide

## Quick Start

### 1. Prerequisites
- Node.js 18+ installed
- MongoDB running locally or cloud URI
- npm or yarn package manager

### 2. Installation
```bash
# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local

# Create upload directories
mkdir -p public/uploads/{documents,avatars}
node setup.js

# Start development server
npm run dev
```

Visit `http://localhost:3000`

## Testing Credentials

**Admin User:**
- Email: admin@lexova.com
- Password: Admin@1234

**Lawyer User:**
- Email: lawyer@lexova.com
- Password: Lawyer@1234

**Client User:**
- Email: client@lexova.com
- Password: Client@1234

## Core Features Implemented

### ✓ Authentication
- User registration with role selection (Client/Lawyer/Admin)
- JWT-based authentication
- Password reset and verification
- Session management

### ✓ Document Management
- Create and edit legal documents
- Document versioning
- Template-based document creation
- Status tracking (draft, pending, completed, etc.)
- File upload and storage

### ✓ E-Signature System
- Multi-party signature workflows
- Signature verification
- Audit trail tracking
- Expiration dates for signing

### ✓ Lawyer Marketplace
- Browse lawyers by specialization
- Lawyer profiles with ratings and reviews
- Availability management
- Rate configuration

### ✓ Consultations & Bookings
- Schedule consultations (video/phone/in-person)
- Calendar management
- Booking reminders
- Payment tracking

### ✓ Subscription Plans
- Free, Basic, Pro, Enterprise tiers
- Feature limits per plan
- Usage tracking

### ✓ Admin Dashboard
- User management
- Lawyer verification
- Document moderation
- Payment tracking

## API Routes Summary

```
Authentication:
  POST   /api/auth/register           - User registration
  POST   /api/auth/login              - User login
  GET    /api/auth/me                 - Get current user
  PUT    /api/auth/me                 - Update profile
  POST   /api/auth/forgot-password    - Request password reset
  POST   /api/auth/reset-password     - Reset password

Documents:
  GET    /api/documents               - List documents
  POST   /api/documents               - Create document
  GET    /api/documents/:id           - Get document
  PUT    /api/documents/:id           - Update document
  DELETE /api/documents/:id           - Delete document

Bookings:
  GET    /api/bookings                - List bookings
  POST   /api/bookings                - Create booking
  GET    /api/bookings/:id            - Get booking
  PUT    /api/bookings/:id            - Update booking
  DELETE /api/bookings/:id            - Cancel booking

Lawyers:
  GET    /api/lawyers                 - List lawyers (with filters)
  GET    /api/lawyers/:id             - Get lawyer profile

Templates:
  GET    /api/templates               - List templates
  GET    /api/templates/:id           - Get template
```

## Database Models

- **User**: Authentication, profiles, subscriptions
- **Document**: Legal documents, signatures, versions
- **Lawyer**: Lawyer profiles, specializations, availability
- **Booking**: Consultations, payments, reviews
- **Template**: Document templates, form fields
- **Message**: Chat messages between users
- **Payment**: Payment records and subscription plans
- **Review**: Lawyer reviews and ratings
- **Business**: Business registration information

## Deployment

### To Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### To Docker
```bash
# Build Docker image
docker build -t lexova .

# Run container
docker run -p 3000:3000 lexova
```

### To Traditional Server
```bash
# Build
npm run build

# Start production server
npm start
```

## Environment Variables

**Required for Development:**
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `EMAIL_USER` - Email for sending notifications
- `EMAIL_PASS` - Email password or app password

**Optional:**
- `NEXT_PUBLIC_API_URL` - Frontend API URL (defaults to http://localhost:3000)
- `STRIPE_SECRET_KEY` - Stripe integration
- `AWS_S3_BUCKET` - Cloud file storage
- `OPENAI_API_KEY` - AI features

## Project Structure

```
app/
├── api/                      # Next.js API routes
├── components/               # React components
├── context/                  # React contexts (Auth)
├── dashboard/                # Authenticated pages
├── admin/                    # Admin dashboard
├── lawyer/                   # Lawyer dashboard
├── layout.tsx                # Root layout
├── page.tsx                  # Home page
├── login/page.tsx            # Login page
├── register/page.tsx         # Registration page
└── styles/globals.css        # Global styles

lib/
├── models/                   # Mongoose schemas
├── services/                 # Business logic
├── middleware/               # Auth middleware
├── api.ts                    # API client
└── mongodb.ts                # DB connection

public/
└── uploads/                  # File storage
```

## Common Tasks

### Add a New API Route
```typescript
// app/api/myfeature/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { protect } from '@/lib/middleware/auth';
import dbConnect from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  const authResult = await protect(req);
  if (authResult.error) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }
  
  await dbConnect();
  // Your logic here
  return NextResponse.json({ success: true });
}
```

### Add a New Model
```typescript
// lib/models/MyModel.ts
import mongoose from 'mongoose';

const schema = new mongoose.Schema({...}, { timestamps: true });
export default mongoose.models.MyModel || mongoose.model('MyModel', schema);
```

### Create a New Page
```typescript
// app/mypage/page.tsx
'use client';
import { useAuth } from '@/app/context/AuthContext';

export default function MyPage() {
  const { user } = useAuth();
  return <div>Page content</div>;
}
```

## Troubleshooting

**MongoDB Connection Issues:**
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env.local`
- Try connection string: `mongodb://localhost:27017/lexova`

**Build Errors:**
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `npm install`
- Check TypeScript: `npm run type-check`

**API Errors:**
- Check network tab in browser dev tools
- Verify JWT token is being sent
- Check MongoDB connection

## Performance Optimization

- Image optimization with Next.js Image component
- Code splitting and lazy loading
- Database indexing on frequently queried fields
- Caching strategies with Next.js

## Security Best Practices

- Never commit `.env.local` to version control
- Use strong JWT_SECRET in production
- Enable CORS properly
- Validate all user inputs
- Use HTTPS in production
- Implement rate limiting on sensitive endpoints

## Future Enhancements

- [ ] Real-time notifications with Socket.io
- [ ] Video calling integration (Twilio/Daily.co)
- [ ] Stripe payment integration
- [ ] Advanced search and filtering
- [ ] Mobile app (React Native)
- [ ] Analytics dashboard
- [ ] AI-powered document suggestions
- [ ] Multi-language support

## Support & Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Documentation](https://docs.mongodb.com)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## License

MIT - See LICENSE file for details
