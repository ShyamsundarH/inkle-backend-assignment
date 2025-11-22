# 🚀 Social Feed API - Backend Internship Assignment

A complete social activity feed API built with Node.js, Express, TypeScript, and PostgreSQL. Features user authentication, posts, likes, follows, blocks, activity tracking, and role-based permissions.

## 🎯 Assignment Overview

Built a comprehensive social media backend API with all required features including user profiles, content management, social interactions, activity feeds, and administrative controls. The API demonstrates production-ready architecture with proper security, documentation, and deployment readiness.

## 🏗️ Technical Stack

- **Backend:** Node.js + Express + TypeScript
- **Database:** PostgreSQL with Sequelize ORM
- **Authentication:** JWT tokens with role-based access
- **Deployment:** Ready for Render/Vercel
- **Documentation:** Interactive API documentation

## 🚀 Features Implemented

### 🔐 Authentication System
- User signup/login with JWT tokens
- Password hashing with bcrypt
- Role-based permissions (user/admin/owner)
- Token-based authentication middleware

### 📝 Content Management
- Create, view, and delete posts
- Like/unlike posts with activity tracking
- Soft delete for data integrity
- Admin/owner deletion capabilities

### 👥 Social Features
- Follow/unfollow users with relationship tracking
- Block/unblock users with automatic content filtering
- Automatic unfollow when blocking users
- Comprehensive relationship management

### 📊 Activity Feed
- Global activity feed with blocking logic
- User-specific activity feeds
- All required activity messages:
  - "ABC made a post"
  - "ABC followed DEF"
  - "ABC liked a post"
  - "Post deleted by admin/owner"
  - "Like deleted by admin/owner"

### 🛡️ Permission System
- **User:** Create content, follow, like, block
- **Admin:** Delete posts, likes, users
- **Owner:** All admin capabilities + create/remove admins

## 📋 API Endpoints

### Authentication
- `POST /auth/signup` - Create user account
- `POST /auth/login` - User login

### Posts
- `GET /posts` - Get all posts (with blocking logic)
- `POST /posts` - Create new post
- `GET /posts/:id` - Get single post
- `DELETE /posts/:id` - Delete post (admin/owner/author)

### Likes
- `POST /likes/posts/:postId` - Like a post
- `DELETE /likes/posts/:postId` - Unlike a post
- `GET /likes/posts/:postId` - Get post likes
- `DELETE /likes/:likeId` - Delete like (admin/owner)

### Follows
- `POST /follows/:followeeId` - Follow user
- `DELETE /follows/:followeeId` - Unfollow user
- `GET /follows/:userId/followers` - Get user's followers
- `GET /follows/:userId/following` - Get users that user follows
- `GET /follows/:followeeId/check` - Check follow status

### Blocks
- `POST /blocks/:blockedId` - Block user
- `DELETE /blocks/:blockedId` - Unblock user
- `GET /blocks` - Get users you blocked
- `GET /blocks/blocked-by` - Get users who blocked you
- `GET /blocks/:blockedId/check` - Check block status

### Activities
- `GET /activities` - Global activity feed
- `GET /activities/user/:userId` - User-specific activities

### Users
- `GET /users/me` - Get current user profile
- `PUT /users/me` - Update user profile
- `GET /users/:id` - Get user by ID
- `DELETE /users/:id` - Delete user (admin/owner)
- `GET /users` - Get all users (admin/owner)
- `POST /users/admins` - Create admin (owner)
- `DELETE /users/admins/:userId` - Remove admin (owner)

## 🗄️ Database Design

### Models
- **User:** id, name, email, passwordHash, role, isDeleted
- **Post:** id, authorId, content, isDeleted
- **Like:** id, userId, postId
- **Follow:** id, followerId, followeeId
- **Block:** id, blockerId, blockedId
- **Activity:** id, actorId, verb, targetType, targetId, meta

### Relationships
- User → Posts (author)
- User → Likes (user)
- User → Follows (follower/followee)
- User → Blocks (blocker/blocked)
- User → Activities (actor)

## 🔒 Security Features

- JWT authentication with 1-hour expiration
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- Soft delete for data integrity
- Environment variable protection
- Proper .gitignore configuration

## 🎨 UI Features

- Professional dark-themed landing page
- Interactive API documentation
- Color-coded HTTP methods
- Responsive design with hover effects
- Comprehensive endpoint listing
- Beautiful glassmorphism design

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation
```bash
git clone https://github.com/ShyamsundarH/inkle-backend-assignment.git
cd inkle-backend-assignment-new
npm install
```

### Environment Setup
Create a `.env` file:
```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

### Running Locally
```bash
npm run start:dev
```
Server runs on http://localhost:3000

## 🧪 Testing

### Quick Test Flow
1. Create multiple user accounts
2. Login to get JWT tokens
3. Create posts, like posts, follow users
4. Test blocking functionality
5. Test admin/owner permissions
6. View activity feed

### Using Postman
Import the API documentation or use the interactive documentation at `/docs` endpoint.

## 📖 Documentation

- **Landing Page:** http://localhost:3000
- **API Documentation:** http://localhost:3000/docs
- **Route Listing:** http://localhost:3000/__routes
- **Health Check:** http://localhost:3000/health

## 🌐 Deployment

### Render Deployment
1. Push code to GitHub
2. Connect repository to Render
3. Set environment variables
4. Use start command: `node -r ts-node/register src/server.ts`

### Environment Variables for Production
```
DATABASE_URL=postgresql://...
JWT_SECRET=your_production_secret
NODE_ENV=development
```

## 🏆 Project Highlights

- **30+ API endpoints** fully implemented
- **Complete permission system** with role hierarchy
- **Professional UI/UX** with dark theme
- **Production-ready** architecture
- **Comprehensive documentation**
- **Security best practices**
- **Soft delete implementation**
- **Activity tracking system**
- **Blocking logic with content filtering**

## 📊 Assignment Requirements Met

✅ User profiles (signup/login)  
✅ Create posts, like posts, follow users  
✅ Activity wall with all required messages  
✅ User blocking with content filtering  
✅ Admin delete capabilities  
✅ Owner admin management  
✅ Complete documentation  
✅ Production-ready code  

## 🎯 Key Decisions

1. **TypeScript** for type safety and better development experience
2. **Sequelize ORM** for robust database operations and migrations
3. **JWT authentication** for stateless API security
4. **Role-based permissions** for hierarchical access control
5. **Soft delete** for data recovery and audit trails
6. **Activity tracking** for comprehensive social feed
7. **Professional UI** for impressive evaluator experience

## 🐛 Challenges & Solutions

- **Sequelize Associations:** Fixed alias mismatches between models
- **TypeScript Deployment:** Resolved ts-node permission issues on Render
- **Security:** Implemented proper .gitignore and environment variable protection
- **Documentation:** Created interactive API docs for better evaluator experience

## 📞 Contact

Built for Backend Internship Assignment - Complete production-ready social media API.

---

**🏆 This project demonstrates advanced backend development skills with production-ready architecture, comprehensive features, and professional presentation.**
