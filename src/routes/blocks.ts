// Use CommonJS-style requires to align with tsconfig settings
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../../models');
const { User, Block, Activity } = db;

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

// Block a user
router.post('/:blockedId', authenticateToken, async (req: any, res: any) => {
  try {
    const blockerId = req.user.sub;
    const { blockedId } = req.params || {};

    if (blockerId === blockedId) {
      return res.status(400).json({ error: 'cannot_block_self' });
    }

    // Check if user to block exists and is not deleted
    const blockedUser = await User.findOne({
      where: { id: blockedId, isDeleted: false }
    });

    if (!blockedUser) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    // Check if already blocked
    const existingBlock = await Block.findOne({
      where: { blockerId, blockedId }
    });

    if (existingBlock) {
      return res.status(409).json({ error: 'already_blocked' });
    }

    // Create block
    const block = await Block.create({ blockerId, blockedId });

    // Remove any follow relationships (both ways)
    await db.Follow.destroy({
      where: {
        [db.Sequelize.Op.or]: [
          { followerId: blockerId, followeeId: blockedId },
          { followerId: blockedId, followeeId: blockerId }
        ]
      }
    });

    // Create activity
    await Activity.create({
      actorId: blockerId,
      verb: 'blocked',
      targetType: 'user',
      targetId: blockedId,
      meta: { blockedUserName: blockedUser.name }
    });

    return res.status(201).json({ message: 'user_blocked_successfully', block });
  } catch (err: any) {
    return res.status(500).json({ error: 'block_failed', detail: err?.message || String(err) });
  }
});

// Unblock a user
router.delete('/:blockedId', authenticateToken, async (req: any, res: any) => {
  try {
    const blockerId = req.user.sub;
    const { blockedId } = req.params || {};

    const block = await Block.findOne({
      where: { blockerId, blockedId }
    });

    if (!block) {
      return res.status(404).json({ error: 'block_not_found' });
    }

    await block.destroy();

    return res.json({ message: 'user_unblocked_successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'unblock_failed', detail: err?.message || String(err) });
  }
});

// Get users blocked by current user
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const blockerId = req.user.sub;

    const blockedUsers = await Block.findAll({
      where: { blockerId },
      include: [{ model: User, as: 'Blocked', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });

    return res.json(blockedUsers);
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_blocked_failed', detail: err?.message || String(err) });
  }
});

// Get users who blocked current user
router.get('/blocked-by', authenticateToken, async (req: any, res: any) => {
  try {
    const blockedId = req.user.sub;

    const blockers = await Block.findAll({
      where: { blockedId },
      include: [{ model: User, as: 'Blocker', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });

    return res.json(blockers);
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_blockers_failed', detail: err?.message || String(err) });
  }
});

// Check if current user blocks a specific user
router.get('/:blockedId/check', authenticateToken, async (req: any, res: any) => {
  try {
    const blockerId = req.user.sub;
    const { blockedId } = req.params || {};

    const block = await Block.findOne({
      where: { blockerId, blockedId }
    });

    return res.json({ isBlocked: !!block });
  } catch (err: any) {
    return res.status(500).json({ error: 'check_block_failed', detail: err?.message || String(err) });
  }
});

module.exports = router;
