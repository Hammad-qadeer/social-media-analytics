# Social Media Analytics Platform

A full-stack web application for tracking and analyzing social media post performance across multiple platforms (Facebook, Twitter, Instagram, LinkedIn). Features include automated engagement simulation, real-time analytics, optimal posting time recommendations, and comprehensive trend analysis.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [Database Seeding](#database-seeding)
- [API Documentation](#api-documentation)
- [Architecture Decisions](#architecture-decisions)
- [Challenges & Solutions](#challenges--solutions)
- [Performance Optimizations](#performance-optimizations)
- [Known Limitations](#known-limitations)

---

## 🎯 Project Overview

This platform helps social media managers analyze their post performance, understand engagement patterns, and optimize posting schedules. The system automatically simulates realistic engagement data and provides actionable insights through interactive dashboards and analytics.

### Core Capabilities

1. **Post Management** - Create, schedule, and publish posts across multiple platforms
2. **Engagement Simulation** - Automated background job generates realistic engagement metrics
3. **Analytics Dashboard** - Real-time overview of performance metrics and trends
4. **Optimal Posting Times** - ML-driven recommendations for best posting schedules
5. **Trend Analysis** - Time-series analytics with moving averages and growth metrics

---

## ✨ Features

### Backend (Node.js + Express + MongoDB)

- ✅ **JWT Authentication** - Secure user auth with access/refresh tokens
- ✅ **Role-Based Access Control** - Admin and user roles
- ✅ **Posts CRUD** - Full post management with validation
- ✅ **Engagement Simulator** - Cron job (30s interval) with realistic time-based variations
- ✅ **Advanced Analytics**:
  - Post-level metrics (engagement rate, CTR, performance score)
  - Optimal posting times with confidence scores
  - Engagement trends with moving averages
  - Dashboard overview with top posts and platform breakdown
- ✅ **Performance**:
  - MongoDB aggregation pipelines
  - In-memory caching (15-30min TTL)
  - Indexed queries for fast lookups
- ✅ **Security**:
  - bcrypt password hashing
  - Rate limiting on sensitive endpoints
  - Input validation with Zod
  - Ownership middleware

### Frontend (React + TypeScript + Vite)

- ✅ **Modern UI** - Responsive design with custom components
- ✅ **Authentication Flow** - Login/Register with protected routes
- ✅ **Dashboard** - Stats cards, trends, top posts, recent activity
- ✅ **Posts Management** - Create modal, listing with filters
- ✅ **Analytics Visualization**:
  - Interactive charts (Recharts)
  - Trends with multiple granularities
  - Optimal times heatmap
- ✅ **State Management** - React Context + Custom Hooks
- ✅ **API Integration** - Axios with automatic token refresh

---

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB 5.0+
- **ODM**: Mongoose
- **Auth**: JWT (jsonwebtoken)
- **Validation**: Zod
- **Security**: bcrypt, helmet, cors, rate-limit
- **Background Jobs**: node-cron
- **Language**: TypeScript

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Icons**: Lucide React
- **Language**: TypeScript
- **Styling**: CSS Modules

### Infrastructure
- **Database**: MongoDB (local or Atlas)
- **Package Manager**: npm
- **Dev Tools**: ts-node-dev, nodemon

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB (local installation OR MongoDB Atlas account)

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd social-media-analytics
```

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in `backend/` directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/social-analytics
JWT_ACCESS_SECRET=your-super-secret-access-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
BCRYPT_ROUNDS=12
```

**Start MongoDB** (if using local installation):

```bash
# Using Docker
docker-compose up -d

# OR start MongoDB service
mongod --dbpath /path/to/data
```

**Start Backend**:

```bash
npm run dev
```

Backend will be available at `http://localhost:5000`

### Step 3: Frontend Setup

```bash
cd ../frontend
npm install
```

Create `.env` file in `frontend/` directory:

```env
VITE_API_URL=http://localhost:5000
```

**Start Frontend**:

```bash
npm run dev
```

Frontend will be available at `http://localhost:5173`

### Step 4: Test the Application

1. Open `http://localhost:5173` in your browser
2. Register a new account
3. Create posts with "Publish Now" status
4. Wait 30 seconds for engagement simulator to run
5. View analytics on Dashboard and Analytics pages

---

## 🔐 Environment Variables

### Backend `.env`

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `5000` | Yes |
| `NODE_ENV` | Environment | `development` / `production` | Yes |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/social-analytics` | Yes |
| `JWT_ACCESS_SECRET` | Secret for access tokens | `random-string-64-chars` | Yes |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | `random-string-64-chars` | Yes |
| `BCRYPT_ROUNDS` | Password hashing rounds | `12` | No (default: 12) |

### Frontend `.env`

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000` | Yes |

**⚠️ Security Note**: NEVER commit `.env` files to version control. Use strong, random secrets in production.

---

## 🌱 Database Seeding

### Quick Start with Demo Data

The fastest way to get started is to seed the database with pre-configured demo data:

```bash
cd backend
npm run seed
```

This will create:
- ✅ **2 Users** (1 admin, 1 regular user)
- ✅ **50 Published Posts** across all platforms
- ✅ **5000+ Engagement Records** spread over last 30 days
- ✅ **Realistic Data Distribution** with time-based variations

### 🔐 Demo Credentials

After seeding, you can login with:

**Admin Account:**
```
Email: admin@demo.com
Password: Demo123!
```

**Regular User Account:**
```
Email: user@demo.com
Password: Demo123!
```

**Note**: Both accounts have the same password for demo purposes. In production, use unique, strong passwords.

### Manual Seeding (No Demo Data)

If you prefer to start fresh without demo data:

1. Start backend and frontend servers
2. Register a new user account via the UI
3. Create posts using the "Create Post" button
4. Posts with "Publish Now" status will automatically generate engagement data every 30 seconds

### Seeding Details

The seed script (`backend/seed.ts`) performs:

1. **Clears existing data** (Users, Posts, Engagements)
2. **Creates 2 users** with hashed passwords
3. **Generates 50 posts**:
   - Distributed across last 30 days
   - Random platforms (Facebook, Twitter, Instagram, LinkedIn)
   - Realistic content with hashtags
   - 70% owned by regular user, 30% by admin
4. **Creates 5000+ engagement records**:
   - Spread across all posts
   - Time-based variations (peak hours get more engagement)
   - Weekend boost (20% increase)
   - Older posts have more accumulated engagement
   - Realistic metrics (likes, comments, shares, clicks, impressions)

### Resetting Data

To reset and re-seed the database:

```bash
cd backend
npm run seed
```

The script will automatically clear all existing data before seeding.

---

## 📚 API Documentation

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}

Response: 201 Created
{
  "user": { "userId": "...", "email": "...", "role": "user" },
  "accessToken": "...",
  "refreshToken": "..."
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}

Response: 200 OK
{
  "user": { ... },
  "accessToken": "...",
  "refreshToken": "..."
}
```

#### Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "..."
}

Response: 200 OK
{
  "accessToken": "..."
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "message": "Logged out successfully"
}
```

### Posts

#### Create Post
```http
POST /api/posts
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "content": "Post content here",
  "platform": "twitter",
  "status": "published",  // or "draft"
  "scheduledAt": "2026-01-10T10:00:00Z"  // optional
}

Response: 201 Created
{
  "message": "Post created successfully",
  "post": { ... }
}
```

#### Get All Posts
```http
GET /api/posts?page=1&limit=10&status=published&platform=twitter
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "posts": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

#### Get Post by ID
```http
GET /api/posts/:id
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "post": { ... }
}
```

#### Update Post
```http
PUT /api/posts/:id
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "content": "Updated content",
  "status": "published"
}

Response: 200 OK
{
  "message": "Post updated successfully",
  "post": { ... }
}
```

#### Delete Post
```http
DELETE /api/posts/:id
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "message": "Post deleted successfully"
}
```

### Analytics

#### Dashboard Overview
```http
GET /api/analytics/dashboard
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "summary": {
    "totalPosts": 15,
    "publishedPosts": 10,
    "draftPosts": 5,
    "totalEngagement": 1500,
    "avgEngagementRate": 3.5,
    "avgClickThroughRate": 5.2,
    "totalImpressions": 42857,
    "totalClicks": 2228
  },
  "topPosts": [ ... ],  // Top 5 by performance score
  "platformBreakdown": [ ... ],
  "recentActivity": [ ... ],  // Last 10 posts
  "engagement7Days": {
    "total": 500,
    "average": 71.4,
    "change": 12.5  // % vs previous 7 days
  },
  "cached": false
}
```

#### Engagement Trends
```http
GET /api/analytics/trends?period=30d&granularity=daily&metric=engagement
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "period": "30d",
  "granularity": "daily",
  "metric": "engagement",
  "data": [
    {
      "timestamp": "2025-12-09",
      "value": 150,
      "movingAvg7d": 145,
      "movingAvg30d": 140
    },
    // ... 30 data points
  ],
  "summary": {
    "total": 4500,
    "average": 150,
    "peak": 300,
    "currentPeriod": 4500,
    "previousPeriod": 4000,
    "growth": 12.5
  }
}
```

#### Optimal Posting Times
```http
GET /api/analytics/optimal-times
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "optimalTimes": [
    {
      "dayOfWeek": 3,  // Wednesday
      "hourOfDay": 14,  // 2 PM
      "averageEngagement": 245.5,
      "confidenceScore": 0.87,
      "sampleSize": 45
    },
    // ... top 5 times
  ],
  "cached": false
}
```

#### Post Analytics
```http
GET /api/posts/:id/analytics
Authorization: Bearer {accessToken}

Response: 200 OK
{
  "metrics": {
    "postId": "...",
    "totalEngagement": 250,
    "totalImpressions": 5000,
    "totalClicks": 300,
    "totalLikes": 180,
    "totalComments": 45,
    "totalShares": 25,
    "engagementRate": 5.0,
    "clickThroughRate": 6.0,
    "avgEngagementPerHour": 10.4,
    "performanceScore": 8.5,
    "hoursSincePublished": 24
  }
}
```

### Query Parameters

#### Posts
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `status` - Filter by status (draft, scheduled, published)
- `platform` - Filter by platform (facebook, twitter, instagram, linkedin)
- `search` - Search in content (case-insensitive)
- `startDate` - Filter posts after this date
- `endDate` - Filter posts before this date
- `sortBy` - Sort field (createdAt, publishedAt, platform)
- `order` - Sort order (asc, desc)

#### Analytics Trends
- `period` - Time window (7d, 30d, 90d)
- `granularity` - Aggregation level (hourly, daily, weekly)
- `metric` - Metric to track (engagement, likes, comments, shares, clicks, impressions)

---

## 🏗 Architecture Decisions

### Backend Architecture

**Clean Architecture Pattern**:
- **Models**: Data schemas and validation
- **Controllers**: Request handling and response formatting
- **Services**: Business logic and complex algorithms
- **Routes**: API endpoint definitions
- **Middleware**: Authentication, validation, error handling
- **Utils**: Helper functions and shared utilities
- **Jobs**: Background tasks

**Why this structure?**
- Clear separation of concerns
- Testable business logic
- Easy to maintain and scale
- Standard Express.js pattern

### Database Design

**MongoDB (NoSQL) over PostgreSQL**:
- ✅ Flexible schema for evolving analytics data
- ✅ Fast document-based queries
- ✅ Native support for time-series data
- ✅ Easy horizontal scaling
- ✅ TTL indexes for automatic data expiration

**Key Indexes**:
```javascript
// Engagement collection
{ userId: 1, timestamp: -1 }  // User's engagement history
{ postId: 1, timestamp: -1 }  // Post's engagement timeline
{ userId: 1, dayOfWeek: 1, hourOfDay: 1 }  // Optimal times
{ timestamp: 1 }  // TTL index (90-day expiration)

// Posts collection
{ userId: 1, status: 1 }  // User's posts by status
{ userId: 1, createdAt: -1 }  // Recent posts
{ userId: 1, publishedAt: -1 }  // Published posts timeline
```

### Caching Strategy

**In-Memory Cache (Simple Map)**:
- **Dashboard**: 30min TTL (data changes slowly)
- **Optimal Times**: 1hr TTL (stable over time)
- **Trends**: 15min TTL (more dynamic)

**Why not Redis?**
- Simpler setup for MVP
- No external dependencies
- Sufficient for single-server deployment
- Easy to migrate to Redis later

### Authentication

**JWT with Refresh Tokens**:
- **Access Token**: 15 minutes (short-lived, secure)
- **Refresh Token**: 7 days (stored in DB, revokable)

**Why this approach?**
- Stateless authentication (scalable)
- Secure with short access token lifespan
- Revokable via refresh token invalidation
- Standard industry practice

### Engagement Simulation

**Cron Job (Every 30 seconds)**:
```javascript
// Realistic engagement generation
- Time-based multipliers (peak hours: 2PM-8PM get 1.5x)
- Weekend boost (Sat-Sun get 1.2x)
- Post age decay (older posts get less engagement)
- Random variations (simulates organic traffic)
```

**Why simulation?**
- No need for real social media APIs
- Controlled testing environment
- Predictable data patterns
- Demonstrates analytics capabilities

---

## Challenges & Solutions

### Challenge 1: Optimal Posting Times Algorithm

**Problem**: How to identify best posting times with statistical significance?

**Solution**:
1. Aggregate engagement by day/hour
2. Calculate average engagement per time slot
3. Remove outliers (< 10 samples)
4. Apply time-based weighting (recent data weighted higher)
5. Calculate confidence scores
6. Return top 5 slots

**Code**: [`analytics.service.ts`](backend/src/services/analytics.service.ts) (lines 137-218)

### Challenge 2: Time-Series Gap Filling

**Problem**: MongoDB aggregation returns only non-zero time slots, creating gaps in charts.

**Solution**:
1. Generate ALL expected time slots in range
2. Create map from aggregation results
3. Fill missing slots with 0 values
4. Calculate moving averages on complete dataset

**Result**: Smooth, continuous trend charts

### Challenge 3: MongoDB Aggregation Performance

**Initial Approach**: Fetch all documents, process in JavaScript
- ❌ Slow for large datasets
- ❌ High memory usage
- ❌ Network transfer overhead

**Optimized Approach**: MongoDB aggregation pipelines
- ✅ Process data in database (faster)
- ✅ Transfer only aggregated results (~90 records vs thousands)
- ✅ Leverage database indexes
- ✅ Scales to millions of records

**Code**: Refactored in [`analytics.service.ts`](backend/src/services/analytics.service.ts) (lines 224-464)

### Challenge 4: userId Type Mismatch in Aggregation

**Problem**: `$match` stage returned no results after aggregation refactor.

**Root Cause**: userId was a string, but Engagement model stores ObjectId.

**Solution**:
```typescript
// Before (broken)
$match: { userId: userId }  // string

// After (working)
$match: { userId: new mongoose.Types.ObjectId(userId) }  // ObjectId
```

**Lesson**: MongoDB aggregation requires exact type matching.

### Challenge 5: Frontend Token Refresh

**Problem**: Access token expires during user session, causing 401 errors.

**Solution**: Axios response interceptor
```typescript
interceptor.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401 && !request._retry) {
      // Attempt token refresh
      // Retry original request with new token
    }
  }
)
```

**Result**: Seamless user experience, no manual re-login required.

---

## ⚡ Performance Optimizations

### Database Level

1. **Compound Indexes** - Optimized for common query patterns
2. **TTL Index** - Auto-delete old engagement data (90 days)
3. **Aggregation Pipelines** - Push computation to database
4. **Lean Queries** - Return plain objects (`.lean()`) when mutations not needed
5. **Indexed Sorting** - Sort using indexed fields for fast queries

### Application Level

1. **In-Memory Caching** - Reduce database queries for analytics
2. **Pagination** - Limit result sets to avoid large transfers
3. **Selective Population** - Only join related documents when needed
4. **Batch Operations** - Aggregate queries over individual lookups
5. **Query Early Return** - Validation checks before expensive operations

### Frontend Level

1. **Code Splitting** - Lazy load routes (React Router)
2. **Memoization** - Cache expensive computations
3. **Debouncing** - Reduce API calls on user input
4. **Optimistic Updates** - Update UI before server response
5. **Chart Optimization** - Use Recharts (performant React library)

### Network Level

1. **Compression** - Gzip response bodies
2. **Token Caching** - Store in localStorage to avoid re-auth
3. **Request Batching** - Combine multiple small requests
4. **HTTP/2** - Enable multiplexing (production)

---

## 🚧 Known Limitations & Assumptions

### Assumptions

1. **Single User Scope**: Analytics calculated per user (no cross-user data)
2. **Simulated Data**: Engagement is generated, not real social media data
3. **90-Day Retention**: Engagement data auto-deletes after 90 days
4. **Published Posts Only**: Analytics only calculated for published posts
5. **One Post Per Platform**: No duplicate platform validation
6. **English Content**: No internationalization support

### Limitations

1. **No Real Social Media Integration**:
   - No OAuth with Facebook/Twitter/etc.
   - No actual posting to social platforms
   - No real engagement data fetching

2. **Single Server Deployment**:
   - In-memory cache not shared across instances
   - Background jobs run on single server
   - No horizontal scaling support (yet)

3. **Basic Caching**:
   - Simple in-memory cache (not Redis)
   - No cache invalidation on data changes
   - Cache cleared on server restart

4. **Limited Analytics**:
   - No sentiment analysis
   - No competitor tracking
   - No audience demographics
   - No A/B testing

5. **Security**:
   - No rate limiting per user (only global)
   - No email verification
   - No password reset flow
   - No 2FA support

6. **UI/UX**:
   - Basic responsive design
   - No dark mode
   - No export functionality (CSV, PDF)
   - No real-time updates (WebSocket)

### Future Enhancements

- [ ] Redis caching for multi-server deployments
- [ ] Real social media API integration
- [ ] WebSocket for real-time analytics
- [ ] Advanced ML for engagement prediction
- [ ] Email notifications for milestones
- [ ] Team collaboration features
- [ ] Custom report builder
- [ ] API rate limiting per user
- [ ] Comprehensive testing suite
- [ ] Docker deployment setup

---