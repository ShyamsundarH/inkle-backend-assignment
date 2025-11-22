// Use CommonJS-style requires to align with tsconfig settings
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../../models');
const { User, Follow, Activity } = db;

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

// Follow a user
router.post('/:followeeId', authenticateToken, async (req: any, res: any) => {
  try {
    const followerId = req.user.sub;
    const { followeeId } = req.params || {};

    if (followerId === followeeId) {
      return res.status(400).json({ error: 'cannot_follow_self' });
    }

    // Check if followee exists and is not deleted
    const followee = await User.findOne({
      where: { id: followeeId, isDeleted: false }
    });

    if (!followee) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    // Check if already following
    const existingFollow = await Follow.findOne({
      where: { followerId, followeeId }
    });

    if (existingFollow) {
      return res.status(409).json({ error: 'already_following' });
    }

    // Check if follower is blocked by followee
    const isBlocked = await db.Block.findOne({
      where: { blockerId: followeeId, blockedId: followerId }
    });

    if (isBlocked) {
      return res.status(403).json({ error: 'access_denied' });
    }

    // Create follow relationship
    const follow = await Follow.create({ followerId, followeeId });

    // Create activity
    await Activity.create({
      actorId: followerId,
      verb: 'followed',
      targetType: 'user',
      targetId: followeeId,
      meta: { followeeName: followee.name }
    });

    return res.status(201).json({ message: 'user_followed_successfully', follow });
  } catch (err: any) {
    return res.status(500).json({ error: 'follow_failed', detail: err?.message || String(err) });
  }
});

// Unfollow a user
router.delete('/:followeeId', authenticateToken, async (req: any, res: any) => {
  try {
    const followerId = req.user.sub;
    const { followeeId } = req.params || {};

    const follow = await Follow.findOne({
      where: { followerId, followeeId }
    });

    if (!follow) {
      return res.status(404).json({ error: 'follow_not_found' });
    }

    await follow.destroy();

    return res.json({ message: 'user_unfollowed_successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'unfollow_failed', detail: err?.message || String(err) });
  }
});

// Get followers of a user
router.get('/:userId/followers', authenticateToken, async (req: any, res: any) => {
  try {
    const { userId } = req.params || {};

    // Check if user exists and is not deleted
    const user = await User.findOne({
      where: { id: userId, isDeleted: false }
    });

    if (!user) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    const followers = await Follow.findAll({
      where: { followeeId: userId },
      include: [{ model: User, as: 'Follower', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });

    return res.json(followers);
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_followers_failed', detail: err?.message || String(err) });
  }
});

// Get users that a user is following
router.get('/:userId/following', authenticateToken, async (req: any, res: any) => {
  try {
    const { userId } = req.params || {};

    // Check if user exists and is not deleted
    const user = await User.findOne({
      where: { id: userId, isDeleted: false }
    });

    if (!user) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    const following = await Follow.findAll({
      where: { followerId: userId },
      include: [{ model: User, as: 'Followee', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });

    return res.json(following);
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_following_failed', detail: err?.message || String(err) });
  }
});

// Check if current user follows a specific user
router.get('/:followeeId/check', authenticateToken, async (req: any, res: any) => {
  try {
    const followerId = req.user.sub;
    const { followeeId } = req.params || {};

    const follow = await Follow.findOne({
      where: { followerId, followeeId }
    });

    return res.json({ isFollowing: !!follow });
  } catch (err: any) {
    return res.status(500).json({ error: 'check_follow_failed', detail: err?.message || String(err) });
  }
});

module.exports = router;
