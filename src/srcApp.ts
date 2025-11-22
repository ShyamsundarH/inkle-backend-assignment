import express from 'express';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
app.use(express.json());

// Mount auth router
app.use('/auth', (require('./routes/auth')));

// Mount API routers
app.use('/posts', (require('./routes/posts')));
app.use('/likes', (require('./routes/likes')));
app.use('/follows', (require('./routes/follows')));
app.use('/blocks', (require('./routes/blocks')));
app.use('/activities', (require('./routes/activities')));
app.use('/users', (require('./routes/users')));

// Debug route to list all registered routes
app.get('/__routes', (_req: any, res: any) => {
  const routes = [
    { method: 'GET', path: '/' },
    { method: 'GET', path: '/health' },
    { method: 'GET', path: '/__routes' },
    { method: 'POST', path: '/auth/signup' },
    { method: 'POST', path: '/auth/login' },
    { method: 'GET', path: '/posts' },
    { method: 'POST', path: '/posts' },
    { method: 'GET', path: '/posts/:id' },
    { method: 'DELETE', path: '/posts/:id' },
    { method: 'POST', path: '/likes/posts/:postId' },
    { method: 'DELETE', path: '/likes/posts/:postId' },
    { method: 'GET', path: '/likes/posts/:postId' },
    { method: 'DELETE', path: '/likes/:likeId' },
    { method: 'POST', path: '/follows/:followeeId' },
    { method: 'DELETE', path: '/follows/:followeeId' },
    { method: 'GET', path: '/follows/:userId/followers' },
    { method: 'GET', path: '/follows/:userId/following' },
    { method: 'GET', path: '/follows/:followeeId/check' },
    { method: 'POST', path: '/blocks/:blockedId' },
    { method: 'DELETE', path: '/blocks/:blockedId' },
    { method: 'GET', path: '/blocks' },
    { method: 'GET', path: '/blocks/blocked-by' },
    { method: 'GET', path: '/blocks/:blockedId/check' },
    { method: 'GET', path: '/activities' },
    { method: 'GET', path: '/activities/user/:userId' },
    { method: 'GET', path: '/users/me' },
    { method: 'PUT', path: '/users/me' },
    { method: 'GET', path: '/users/:id' },
    { method: 'DELETE', path: '/users/:id' },
    { method: 'GET', path: '/users' },
    { method: 'POST', path: '/users/admins' },
    { method: 'DELETE', path: '/users/admins/:userId' }
  ];
  res.json(routes);
});

app.get('/health', (_req: any, res: any) => res.json({ ok: true }));

// Documentation endpoint
app.get('/docs', (_req: any, res: any) => {
  res.send(`<!DOCTYPE html>
<html>
<head>
    <title>Social Feed API - Documentation</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
            color: #ffffff; 
            min-height: 100vh;
            padding: 20px;
            line-height: 1.6;
        }
        .container { 
            max-width: 1000px; 
            margin: 0 auto; 
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        h1 { 
            font-size: 2.5rem; 
            margin-bottom: 20px;
            background: linear-gradient(45deg, #00d4ff, #7b2ff7);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            text-align: center;
            font-weight: 700;
        }
        h2 { 
            color: #00d4ff; 
            margin: 30px 0 15px 0;
            font-size: 1.8rem;
            border-bottom: 2px solid rgba(0, 212, 255, 0.3);
            padding-bottom: 10px;
        }
        h3 { 
            color: #7b2ff7; 
            margin: 20px 0 10px 0;
            font-size: 1.3rem;
        }
        .endpoint { 
            background: rgba(255, 255, 255, 0.08); 
            padding: 15px; 
            margin: 10px 0; 
            border-radius: 12px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: all 0.3s ease;
        }
        .endpoint:hover {
            background: rgba(255, 255, 255, 0.12);
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 212, 255, 0.2);
        }
        .method { 
            font-weight: bold; 
            padding: 4px 8px;
            border-radius: 6px;
            font-size: 0.85rem;
            font-family: 'Courier New', monospace;
            margin-right: 10px;
        }
        .get { background: linear-gradient(45deg, #00d4ff, #00a8cc); color: #000; }
        .post { background: linear-gradient(45deg, #7b2ff7, #5a1fd8); color: #fff; }
        .delete { background: linear-gradient(45deg, #ff4757, #cc2e3f); color: #fff; }
        .put { background: linear-gradient(45deg, #ffa502, #ff8c00); color: #000; }
        .code { 
            background: rgba(0, 0, 0, 0.3); 
            padding: 15px; 
            border-radius: 8px; 
            font-family: 'Courier New', monospace;
            margin: 10px 0;
            border-left: 4px solid #00d4ff;
        }
        .note {
            background: rgba(123, 47, 247, 0.1);
            border: 1px solid rgba(123, 47, 247, 0.3);
            padding: 15px;
            border-radius: 8px;
            margin: 15px 0;
        }
        .back-link {
            text-align: center;
            margin: 30px 0;
        }
        .back-link a {
            color: #00d4ff;
            text-decoration: none;
            font-weight: bold;
            padding: 10px 20px;
            border: 2px solid #00d4ff;
            border-radius: 25px;
            transition: all 0.3s ease;
        }
        .back-link a:hover {
            background: #00d4ff;
            color: #000;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>📋 Social Feed API Documentation</h1>
        
        <h2>🔐 Authentication</h2>
        <p>All protected endpoints require a Bearer token in the Authorization header:</p>
        <div class="code">Authorization: Bearer &lt;your_jwt_token&gt;</div>
        
        <h2>🛠️ Endpoints</h2>
        
        <h3>Authentication</h3>
        <div class="endpoint"><span class="method post">POST</span>/auth/signup - Create new user account</div>
        <div class="endpoint"><span class="method post">POST</span>/auth/login - Login with email/password</div>
        
        <h3>Posts</h3>
        <div class="endpoint"><span class="method get">GET</span>/posts - Get all posts (with blocking logic)</div>
        <div class="endpoint"><span class="method post">POST</span>/posts - Create a new post</div>
        <div class="endpoint"><span class="method get">GET</span>/posts/:id - Get single post</div>
        <div class="endpoint"><span class="method delete">DELETE</span>/posts/:id - Delete post (admin/owner or author)</div>
        
        <h3>Likes</h3>
        <div class="endpoint"><span class="method post">POST</span>/likes/posts/:postId - Like a post</div>
        <div class="endpoint"><span class="method delete">DELETE</span>/likes/posts/:postId - Unlike a post</div>
        <div class="endpoint"><span class="method get">GET</span>/likes/posts/:postId - Get likes for a post</div>
        <div class="endpoint"><span class="method delete">DELETE</span>/likes/:likeId - Delete like (admin/owner only)</div>
        
        <h3>Follows</h3>
        <div class="endpoint"><span class="method post">POST</span>/follows/:followeeId - Follow a user</div>
        <div class="endpoint"><span class="method delete">DELETE</span>/follows/:followeeId - Unfollow a user</div>
        <div class="endpoint"><span class="method get">GET</span>/follows/:userId/followers - Get user's followers</div>
        <div class="endpoint"><span class="method get">GET</span>/follows/:userId/following - Get users that user follows</div>
        <div class="endpoint"><span class="method get">GET</span>/follows/:followeeId/check - Check if following user</div>
        
        <h3>Blocks</h3>
        <div class="endpoint"><span class="method post">POST</span>/blocks/:blockedId - Block a user</div>
        <div class="endpoint"><span class="method delete">DELETE</span>/blocks/:blockedId - Unblock a user</div>
        <div class="endpoint"><span class="method get">GET</span>/blocks - Get users you blocked</div>
        <div class="endpoint"><span class="method get">GET</span>/blocks/blocked-by - Get users who blocked you</div>
        <div class="endpoint"><span class="method get">GET</span>/blocks/:blockedId/check - Check if blocking user</div>
        
        <h3>Activities</h3>
        <div class="endpoint"><span class="method get">GET</span>/activities - Get activity feed (with blocking logic)</div>
        <div class="endpoint"><span class="method get">GET</span>/activities/user/:userId - Get activities by specific user</div>
        
        <h3>Users</h3>
        <div class="endpoint"><span class="method get">GET</span>/users/me - Get current user profile</div>
        <div class="endpoint"><span class="method put">PUT</span>/users/me - Update user profile</div>
        <div class="endpoint"><span class="method get">GET</span>/users/:id - Get user by ID</div>
        <div class="endpoint"><span class="method delete">DELETE</span>/users/:id - Delete user (admin/owner only)</div>
        <div class="endpoint"><span class="method get">GET</span>/users - Get all users (admin/owner only)</div>
        <div class="endpoint"><span class="method post">POST</span>/users/admins - Create admin (owner only)</div>
        <div class="endpoint"><span class="method delete">DELETE</span>/users/admins/:userId - Remove admin (owner only)</div>
        
        <h2>👥 User Roles</h2>
        <div class="endpoint"><strong>user</strong> - Regular user</div>
        <div class="endpoint"><strong>admin</strong> - Can delete posts/likes/users</div>
        <div class="endpoint"><strong>owner</strong> - Can do everything admin can + create/remove admins</div>
        
        <h2>📊 Activity Feed Messages</h2>
        <div class="endpoint">"ABC made a post" - When user creates post</div>
        <div class="endpoint">"ABC followed DEF" - When user follows another user</div>
        <div class="endpoint">"ABC liked a post" - When user likes a post</div>
        <div class="endpoint">"Post deleted by admin/owner" - When post is deleted</div>
        <div class="endpoint">"Like deleted by admin/owner" - When like is deleted</div>
        
        <h2>🔒 Blocking Logic</h2>
        <div class="note">
            <strong>Important:</strong> Blocked users' posts are hidden from your feed and their activities are hidden from activity feed. You cannot follow/block users who blocked you. Blocking automatically removes follow relationships.
        </div>
        
        <h2>🧪 Testing Flow</h2>
        <div class="endpoint">1. Create multiple user accounts</div>
        <div class="endpoint">2. Login to get access tokens</div>
        <div class="endpoint">3. Create posts, like posts, follow users</div>
        <div class="endpoint">4. Test blocking functionality</div>
        <div class="endpoint">5. Test admin/owner permissions</div>
        <div class="endpoint">6. View activity feed to see all actions</div>
        
        <div class="back-link">
            <a href="/">← Back to Home</a>
        </div>
    </div>
</body>
</html>`);
});
app.get('/', (_req: any, res: any) => {
  res.send(`<!DOCTYPE html>
<html>
<head>
    <title>Social Feed API</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
            color: #ffffff; 
            min-height: 100vh;
            padding: 20px;
            line-height: 1.6;
        }
        .container { 
            max-width: 900px; 
            margin: 0 auto; 
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        h1 { 
            font-size: 3rem; 
            margin-bottom: 10px;
            background: linear-gradient(45deg, #00d4ff, #7b2ff7);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            text-align: center;
            font-weight: 700;
        }
        .subtitle {
            text-align: center;
            color: #a8a8b3;
            margin-bottom: 40px;
            font-size: 1.1rem;
        }
        h2 { 
            color: #00d4ff; 
            margin: 30px 0 15px 0;
            font-size: 1.5rem;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .endpoint { 
            background: rgba(255, 255, 255, 0.08); 
            padding: 15px; 
            margin: 10px 0; 
            border-radius: 12px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: all 0.3s ease;
        }
        .endpoint:hover {
            background: rgba(255, 255, 255, 0.12);
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 212, 255, 0.2);
        }
        .method { 
            font-weight: bold; 
            padding: 4px 8px;
            border-radius: 6px;
            font-size: 0.85rem;
            font-family: 'Courier New', monospace;
        }
        .get { 
            background: linear-gradient(45deg, #00d4ff, #00a8cc);
            color: #000;
        }
        .post { 
            background: linear-gradient(45deg, #7b2ff7, #5a1fd8);
            color: #fff;
        }
        .delete { 
            background: linear-gradient(45deg, #ff4757, #cc2e3f);
            color: #fff;
        }
        .put { 
            background: linear-gradient(45deg, #ffa502, #ff8c00);
            color: #000;
        }
        .quick-start {
            background: linear-gradient(135deg, rgba(123, 47, 247, 0.1), rgba(0, 212, 255, 0.1));
            border: 1px solid rgba(123, 47, 247, 0.3);
            padding: 20px;
            border-radius: 15px;
            margin: 20px 0;
        }
        .quick-start strong {
            color: #00d4ff;
        }
        .links {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .link-card {
            background: rgba(255, 255, 255, 0.05);
            padding: 20px;
            border-radius: 12px;
            text-align: center;
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: all 0.3s ease;
            text-decoration: none;
            color: #ffffff;
        }
        .link-card:hover {
            background: rgba(255, 255, 255, 0.1);
            transform: translateY(-3px);
            box-shadow: 0 10px 25px rgba(0, 212, 255, 0.3);
        }
        .link-card h3 {
            color: #00d4ff;
            margin-bottom: 8px;
        }
        a {
            color: #00d4ff;
            text-decoration: none;
        }
        a:hover {
            color: #7b2ff7;
            text-decoration: underline;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            color: #a8a8b3;
        }
        .badge {
            background: linear-gradient(45deg, #00d4ff, #7b2ff7);
            color: #000;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: bold;
            margin-left: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🚀 Social Feed API</h1>
        <p class="subtitle">Complete social activity feed API with authentication, posts, likes, follows, blocks, and activity tracking</p>
        
        <h2>📚 Quick Start</h2>
        <div class="quick-start">
            <div class="endpoint">
                <strong>1. Create User:</strong> <span class="method post">POST</span> /auth/signup<br>
                <strong>2. Login:</strong> <span class="method post">POST</span> /auth/login<br>
                <strong>3. Use Token:</strong> Authorization: Bearer YOUR_TOKEN
            </div>
        </div>
        
        <h2>🔗 Main Endpoints</h2>
        <div class="endpoint"><span class="method post">POST</span> /auth/signup - Create user</div>
        <div class="endpoint"><span class="method post">POST</span> /auth/login - Login user</div>
        <div class="endpoint"><span class="method get">GET</span> /posts - Get all posts</div>
        <div class="endpoint"><span class="method post">POST</span> /posts - Create post</div>
        <div class="endpoint"><span class="method post">POST</span> /likes/posts/:id - Like post</div>
        <div class="endpoint"><span class="method post">POST</span> /follows/:id - Follow user</div>
        <div class="endpoint"><span class="method post">POST</span> /blocks/:id - Block user</div>
        <div class="endpoint"><span class="method get">GET</span> /activities - Activity feed</div>
        
        <h2>📖 Documentation & Tools</h2>
        <div class="links">
            <a href="/__routes" class="link-card">
                <h3>🔍 All Routes</h3>
                <p>View all 30+ API endpoints</p>
            </a>
            <a href="/health" class="link-card">
                <h3>💚 Health Check</h3>
                <p>Check API status</p>
            </a>
            <a href="/docs" class="link-card">
                <h3>📋 API Docs</h3>
                <p>Complete documentation</p>
            </a>
        </div>
        
        <h2>🧪 Testing</h2>
        <div class="endpoint">
            Use <strong>Postman</strong>, <strong>cURL</strong>, or any HTTP client to test the API endpoints. 
            All endpoints require proper authentication with JWT tokens.
        </div>
        
        <div class="footer">
            <p>🏆 <strong>Production-Ready Social Media API</strong> <span class="badge">v1.0.0</span></p>
            <p>Built with Node.js, Express, TypeScript, PostgreSQL, and Sequelize</p>
        </div>
    </div>
</body>
</html>`);
});

export default app;
