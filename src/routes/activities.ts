// Use CommonJS-style requires to align with tsconfig settings
const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../../models');
const { User, Activity } = db;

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

// Get activity feed with blocking logic
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;
    const { page = 1, limit = 20 } = req.query || {};

    // Get blocked users
    const blockedUsers = await db.Block.findAll({
      where: { blockerId: userId },
      attributes: ['blockedId']
    });
    const blockedUserIds = blockedUsers.map((block: any) => block.blockedId);

    const activities = await Activity.findAll({
      where: {
        '$Actor.id$': { [db.Sequelize.Op.notIn]: blockedUserIds },
        '$Actor.isDeleted$': false
      },
      include: [
        {
          model: User,
          as: 'Actor',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    // Format activities for display
    const formattedActivities = activities.map((activity: any) => {
      const actor = activity.Actor;
      let message = '';
      let details = {};

      switch (activity.verb) {
        case 'posted':
          message = `${actor.name} made a post`;
          details = { content: activity.meta?.content };
          break;
        case 'followed':
          message = `${actor.name} followed ${activity.meta?.followeeName || 'someone'}`;
          details = { followeeId: activity.targetId };
          break;
        case 'liked':
          message = `${actor.name} liked a post`;
          details = { postId: activity.targetId, postAuthorId: activity.meta?.postAuthorId };
          break;
        case 'blocked':
          message = `${actor.name} blocked ${activity.meta?.blockedUserName || 'someone'}`;
          details = { blockedId: activity.targetId };
          break;
        case 'deleted_post':
          const deletedBy = activity.meta?.deletedBy || 'user';
          message = `Post deleted by ${deletedBy}`;
          details = { 
            deletedBy,
            originalAuthor: activity.meta?.originalAuthor,
            postContent: activity.meta?.postContent
          };
          break;
        case 'deleted_like':
          const likeDeletedBy = activity.meta?.deletedBy || 'admin';
          message = `Like deleted by ${likeDeletedBy}`;
          details = { 
            deletedBy: likeDeletedBy,
            originalUserId: activity.meta?.originalUserId,
            postId: activity.meta?.postId
          };
          break;
        default:
          message = `${actor.name} performed an action`;
          details = { verb: activity.verb, targetType: activity.targetType };
      }

      return {
        id: activity.id,
        message,
        details,
        actor: {
          id: actor.id,
          name: actor.name,
          email: actor.email
        },
        verb: activity.verb,
        targetType: activity.targetType,
        targetId: activity.targetId,
        meta: activity.meta,
        createdAt: activity.createdAt
      };
    });

    return res.json({
      activities: formattedActivities,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: formattedActivities.length
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_activities_failed', detail: err?.message || String(err) });
  }
});

// Get activities by a specific user
router.get('/user/:userId', authenticateToken, async (req: any, res: any) => {
  try {
    const currentUserId = req.user.sub;
    const { userId } = req.params || {};
    const { page = 1, limit = 20 } = req.query || {};

    // Check if user exists and is not deleted
    const user = await User.findOne({
      where: { id: userId, isDeleted: false }
    });

    if (!user) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    // Check if current user is blocked by the target user
    const isBlocked = await db.Block.findOne({
      where: { blockerId: userId, blockedId: currentUserId }
    });

    if (isBlocked) {
      return res.status(403).json({ error: 'access_denied' });
    }

    const activities = await Activity.findAll({
      where: { actorId: userId },
      include: [
        {
          model: User,
          as: 'Actor',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    // Format activities (same logic as above)
    const formattedActivities = activities.map((activity: any) => {
      const actor = activity.Actor;
      let message = '';
      let details = {};

      switch (activity.verb) {
        case 'posted':
          message = `${actor.name} made a post`;
          details = { content: activity.meta?.content };
          break;
        case 'followed':
          message = `${actor.name} followed ${activity.meta?.followeeName || 'someone'}`;
          details = { followeeId: activity.targetId };
          break;
        case 'liked':
          message = `${actor.name} liked a post`;
          details = { postId: activity.targetId, postAuthorId: activity.meta?.postAuthorId };
          break;
        case 'blocked':
          message = `${actor.name} blocked ${activity.meta?.blockedUserName || 'someone'}`;
          details = { blockedId: activity.targetId };
          break;
        case 'deleted_post':
          const deletedBy = activity.meta?.deletedBy || 'user';
          message = `Post deleted by ${deletedBy}`;
          details = { 
            deletedBy,
            originalAuthor: activity.meta?.originalAuthor,
            postContent: activity.meta?.postContent
          };
          break;
        case 'deleted_like':
          const likeDeletedBy = activity.meta?.deletedBy || 'admin';
          message = `Like deleted by ${likeDeletedBy}`;
          details = { 
            deletedBy: likeDeletedBy,
            originalUserId: activity.meta?.originalUserId,
            postId: activity.meta?.postId
          };
          break;
        default:
          message = `${actor.name} performed an action`;
          details = { verb: activity.verb, targetType: activity.targetType };
      }

      return {
        id: activity.id,
        message,
        details,
        actor: {
          id: actor.id,
          name: actor.name,
          email: actor.email
        },
        verb: activity.verb,
        targetType: activity.targetType,
        targetId: activity.targetId,
        meta: activity.meta,
        createdAt: activity.createdAt
      };
    });

    return res.json({
      activities: formattedActivities,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: formattedActivities.length
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_user_activities_failed', detail: err?.message || String(err) });
  }
});

module.exports = router;
