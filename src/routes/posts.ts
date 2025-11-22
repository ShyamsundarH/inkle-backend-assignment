// Use CommonJS-style requires to align with tsconfig settings
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../../models');
const { User, Post, Activity } = db;

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

// Authentication middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'access_token_required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: 'invalid_token' });
    }
    req.user = user;
    next();
  });
}

// Check if user can delete post (owner, admin, or post author)
async function canDeletePost(userId: string, userRole: string, post: any) {
  if (userRole === 'owner' || userRole === 'admin') {
    return true;
  }
  return post.authorId === userId;
}

// Create a new post
router.post('/', authenticateToken, async (req: any, res: any) => {
  try {
    const { content } = req.body || {};
    const userId = req.user.sub;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'content is required' });
    }

    const post = await Post.create({
      authorId: userId,
      content: content.trim()
    });

    // Create activity
    await Activity.create({
      actorId: userId,
      verb: 'posted',
      targetType: 'post',
      targetId: post.id,
      meta: { content: content.trim() }
    });

    const createdPost = await Post.findByPk(post.id, {
      include: [{ model: User, as: 'author', attributes: ['id', 'name', 'email'] }]
    });

    return res.status(201).json(createdPost);
  } catch (err: any) {
    return res.status(500).json({ error: 'post_creation_failed', detail: err?.message || String(err) });
  }
});

// Get all posts (with blocking logic)
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;
    const { page = 1, limit = 10 } = req.query || {};

    // Get blocked users
    const blockedUsers = await db.Block.findAll({
      where: { blockerId: userId },
      attributes: ['blockedId']
    });
    const blockedUserIds = blockedUsers.map((block: any) => block.blockedId);

    const posts = await Post.findAll({
      where: {
        isDeleted: false,
        '$author.id$': { [db.Sequelize.Op.notIn]: blockedUserIds }
      },
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'email'],
          where: { isDeleted: false }
        },
        {
          model: db.Like,
          as: 'Likes',
          include: [{ model: User, as: 'user', attributes: ['id', 'name'] }]
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    return res.json(posts);
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_posts_failed', detail: err?.message || String(err) });
  }
});

// Get a single post
router.get('/:id', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;
    const { id } = req.params || {};

    const post = await Post.findOne({
      where: { id, isDeleted: false },
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'email'],
          where: { isDeleted: false }
        },
        {
          model: db.Like,
          as: 'Likes',
          include: [{ model: User, as: 'user', attributes: ['id', 'name'] }]
        }
      ]
    });

    if (!post) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    // Check if post author is blocked
    const isBlocked = await db.Block.findOne({
      where: { blockerId: userId, blockedId: post.authorId }
    });

    if (isBlocked) {
      return res.status(403).json({ error: 'access_denied' });
    }

    return res.json(post);
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_post_failed', detail: err?.message || String(err) });
  }
});

// Delete a post (admin/owner or post author)
router.delete('/:id', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;
    const userRole = req.user.role;
    const { id } = req.params || {};

    const post = await Post.findByPk(id);
    if (!post || post.isDeleted) {
      return res.status(404).json({ error: 'post_not_found' });
    }

    const canDelete = await canDeletePost(userId, userRole, post);
    if (!canDelete) {
      return res.status(403).json({ error: 'insufficient_permissions' });
    }

    // Soft delete the post
    await post.update({ isDeleted: true });

    // Create activity
    const deleter = await User.findByPk(userId);
    await Activity.create({
      actorId: userId,
      verb: 'deleted_post',
      targetType: 'post',
      targetId: post.id,
      meta: { 
        deletedBy: userRole,
        originalAuthor: post.authorId,
        postContent: post.content
      }
    });

    return res.json({ message: 'post_deleted_successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'post_deletion_failed', detail: err?.message || String(err) });
  }
});

module.exports = router;
