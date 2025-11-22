# Social Feed API Documentation

## Base URL
```
http://localhost:3000
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Authentication
- `POST /auth/signup` - Create new user account
- `POST /auth/login` - Login with email/password

### Posts
- `GET /posts` - Get all posts (with blocking logic)
- `POST /posts` - Create a new post
- `GET /posts/:id` - Get single post
- `DELETE /posts/:id` - Delete post (admin/owner or author)

### Likes
- `POST /likes/posts/:postId` - Like a post
- `DELETE /likes/posts/:postId` - Unlike a post
- `GET /likes/posts/:postId` - Get likes for a post
- `DELETE /likes/:likeId` - Delete like (admin/owner only)

### Follows
- `POST /follows/:followeeId` - Follow a user
- `DELETE /follows/:followeeId` - Unfollow a user
- `GET /follows/:userId/followers` - Get user's followers
- `GET /follows/:userId/following` - Get users that user follows
- `GET /follows/:followeeId/check` - Check if following user

### Blocks
- `POST /blocks/:blockedId` - Block a user
- `DELETE /blocks/:blockedId` - Unblock a user
- `GET /blocks` - Get users you blocked
- `GET /blocks/blocked-by` - Get users who blocked you
- `GET /blocks/:blockedId/check` - Check if blocking user

### Activities
- `GET /activities` - Get activity feed (with blocking logic)
- `GET /activities/user/:userId` - Get activities by specific user

### Users
- `GET /users/me` - Get current user profile
- `PUT /users/me` - Update user profile
- `GET /users/:id` - Get user by ID
- `DELETE /users/:id` - Delete user (admin/owner only)
- `GET /users` - Get all users (admin/owner only)
- `POST /users/admins` - Create admin (owner only)
- `DELETE /users/admins/:userId` - Remove admin (owner only)

## User Roles
- `user` - Regular user
- `admin` - Can delete posts/likes/users
- `owner` - Can do everything admin can + create/remove admins

## Activity Feed Messages
- "ABC made a post" - When user creates post
- "ABC followed DEF" - When user follows another user
- "ABC liked a post" - When user likes a post
- "Post deleted by admin/owner" - When post is deleted
- "Like deleted by admin/owner" - When like is deleted

## Blocking Logic
- Blocked users' posts are hidden from your feed
- Blocked users' activities are hidden from activity feed
- You cannot follow/block users who blocked you
- Blocking automatically removes follow relationships

## Testing Flow
1. Create multiple user accounts
2. Login to get access tokens
3. Create posts, like posts, follow users
4. Test blocking functionality
5. Test admin/owner permissions
6. View activity feed to see all actions
