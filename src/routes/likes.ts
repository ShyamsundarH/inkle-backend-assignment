// Use CommonJS-style requires to align with tsconfig settings
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../../models');
const { User, Post, Like, Activity } = db;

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

// Like a post
router.post('/posts/:postId', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;
    const { postId } = req.params || {};

    // Check if post exists and is not deleted
    const post = await Post.findOne({
      where: { id: postId, isDeleted: false },
      include: [{ model: User, as: 'author', attributes: ['id', 'name'] }]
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

    // Check if already liked
    const existingLike = await Like.findOne({
      where: { userId, postId }
    });

    if (existingLike) {
      return res.status(409).json({ error: 'already_liked' });
    }

    // Create like
    const like = await Like.create({ userId, postId });

    // Create activity
    await Activity.create({
      actorId: userId,
      verb: 'liked',
      targetType: 'post',
      targetId: postId,
      meta: { postAuthorId: post.authorId }
    });

    return res.status(201).json({ message: 'post_liked_successfully', like });
  } catch (err: any) {
    return res.status(500).json({ error: 'like_failed', detail: err?.message || String(err) });
  }
});

// Unlike a post
router.delete('/posts/:postId', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;
    const { postId } = req.params || {};

    const like = await Like.findOne({
      where: { userId, postId }
    });

    if (!like) {
      return res.status(404).json({ error: 'like_not_found' });
    }

    await like.destroy();

    return res.json({ message: 'post_unliked_successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'unlike_failed', detail: err?.message || String(err) });
  }
});

// Get likes for a post
router.get('/posts/:postId', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;
    const { postId } = req.params || {};

    // Check if post exists and is accessible
    const post = await Post.findOne({
      where: { id: postId, isDeleted: false }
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

    const likes = await Like.findAll({
      where: { postId },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });

    return res.json(likes);
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_likes_failed', detail: err?.message || String(err) });
  }
});

// Delete a like (admin/owner only)
router.delete('/:likeId', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;
    const userRole = req.user.role;
    const { likeId } = req.params || {};

    if (userRole !== 'admin' && userRole !== 'owner') {
      return res.status(403).json({ error: 'insufficient_permissions' });
    }

    const like = await Like.findByPk(likeId);
    if (!like) {
      return res.status(404).json({ error: 'like_not_found' });
    }

    await like.destroy();

    // Create activity
    await Activity.create({
      actorId: userId,
      verb: 'deleted_like',
      targetType: 'like',
      targetId: likeId,
      meta: { 
        deletedBy: userRole,
        originalUserId: like.userId,
        postId: like.postId
      }
    });

    return res.json({ message: 'like_deleted_successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'delete_like_failed', detail: err?.message || String(err) });
  }
});

module.exports = router;
