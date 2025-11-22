// Use CommonJS-style requires to align with tsconfig settings
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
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

// Admin/Owner middleware
function requireAdminOrOwner(req: any, res: any, next: any) {
  const userRole = req.user.role;
  if (userRole !== 'admin' && userRole !== 'owner') {
    return res.status(403).json({ error: 'insufficient_permissions' });
  }
  next();
}

// Get current user profile
router.get('/me', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;

    const user = await User.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'role', 'createdAt']
    });

    if (!user || user.isDeleted) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    return res.json(user);
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_user_failed', detail: err?.message || String(err) });
  }
});

// Get user profile by ID
router.get('/:id', authenticateToken, async (req: any, res: any) => {
  try {
    const currentUserId = req.user.sub;
    const { id } = req.params || {};

    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'role', 'createdAt']
    });

    if (!user || user.isDeleted) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    // Check if current user is blocked by the target user
    const isBlocked = await db.Block.findOne({
      where: { blockerId: id, blockedId: currentUserId }
    });

    if (isBlocked) {
      return res.status(403).json({ error: 'access_denied' });
    }

    return res.json(user);
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_user_failed', detail: err?.message || String(err) });
  }
});

// Update user profile
router.put('/me', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.sub;
    const { name, email, password } = req.body || {};

    const user = await User.findByPk(userId);
    if (!user || user.isDeleted) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (email !== undefined) {
      // Check if email is already taken by another user
      const existingUser = await User.findOne({
        where: { email, id: { [db.Sequelize.Op.ne]: userId } }
      });
      if (existingUser) {
        return res.status(409).json({ error: 'email_already_in_use' });
      }
      updates.email = email;
    }
    if (password !== undefined) {
      updates.passwordHash = await bcrypt.hash(password, 10);
    }

    await user.update(updates);

    const updatedUser = await User.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'role', 'createdAt']
    });

    return res.json(updatedUser);
  } catch (err: any) {
    return res.status(500).json({ error: 'update_user_failed', detail: err?.message || String(err) });
  }
});

// Delete user (admin/owner only)
router.delete('/:id', authenticateToken, requireAdminOrOwner, async (req: any, res: any) => {
  try {
    const currentUserId = req.user.sub;
    const currentUserRole = req.user.role;
    const { id } = req.params || {};

    const user = await User.findByPk(id);
    if (!user || user.isDeleted) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    // Owners cannot delete other owners
    if (currentUserRole === 'owner' && user.role === 'owner' && currentUserId !== id) {
      return res.status(403).json({ error: 'cannot_delete_owner' });
    }

    // Soft delete the user
    await user.update({ isDeleted: true });

    // Create activity
    await Activity.create({
      actorId: currentUserId,
      verb: 'deleted_user',
      targetType: 'user',
      targetId: id,
      meta: { 
        deletedBy: currentUserRole,
        deletedUserName: user.name,
        deletedUserEmail: user.email
      }
    });

    return res.json({ message: 'user_deleted_successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'delete_user_failed', detail: err?.message || String(err) });
  }
});

// Create admin (owner only)
router.post('/admins', authenticateToken, async (req: any, res: any) => {
  try {
    const currentUserId = req.user.sub;
    const currentUserRole = req.user.role;
    const { userId } = req.body || {};

    if (currentUserRole !== 'owner') {
      return res.status(403).json({ error: 'insufficient_permissions' });
    }

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const user = await User.findByPk(userId);
    if (!user || user.isDeleted) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    if (user.role === 'admin' || user.role === 'owner') {
      return res.status(409).json({ error: 'user_already_admin_or_owner' });
    }

    await user.update({ role: 'admin' });

    // Create activity
    await Activity.create({
      actorId: currentUserId,
      verb: 'created_admin',
      targetType: 'user',
      targetId: userId,
      meta: { 
        adminName: user.name,
        adminEmail: user.email
      }
    });

    return res.json({ message: 'admin_created_successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'create_admin_failed', detail: err?.message || String(err) });
  }
});

// Remove admin (owner only)
router.delete('/admins/:userId', authenticateToken, async (req: any, res: any) => {
  try {
    const currentUserId = req.user.sub;
    const currentUserRole = req.user.role;
    const { userId } = req.params || {};

    if (currentUserRole !== 'owner') {
      return res.status(403).json({ error: 'insufficient_permissions' });
    }

    const user = await User.findByPk(userId);
    if (!user || user.isDeleted) {
      return res.status(404).json({ error: 'user_not_found' });
    }

    if (user.role !== 'admin') {
      return res.status(409).json({ error: 'user_is_not_admin' });
    }

    await user.update({ role: 'user' });

    // Create activity
    await Activity.create({
      actorId: currentUserId,
      verb: 'removed_admin',
      targetType: 'user',
      targetId: userId,
      meta: { 
        removedAdminName: user.name,
        removedAdminEmail: user.email
      }
    });

    return res.json({ message: 'admin_removed_successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: 'remove_admin_failed', detail: err?.message || String(err) });
  }
});

// Get all users (admin/owner only)
router.get('/', authenticateToken, requireAdminOrOwner, async (req: any, res: any) => {
  try {
    const { page = 1, limit = 20 } = req.query || {};

    const users = await User.findAll({
      where: { isDeleted: false },
      attributes: ['id', 'name', 'email', 'role', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit)
    });

    return res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: users.length
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'fetch_users_failed', detail: err?.message || String(err) });
  }
});

module.exports = router;
