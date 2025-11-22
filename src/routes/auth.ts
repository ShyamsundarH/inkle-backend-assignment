// Use CommonJS-style requires to align with tsconfig settings
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../../models');
const { User } = db;

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

function sanitizeUser(user: any) {
  if (!user) return user;
  const { passwordHash, ...rest } = user.get ? user.get({ plain: true }) : user;
  return rest;
}

router.post('/signup', async (req: any, res: any) => {
  try {
    const { name, email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    // Check existing
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'email already in use' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name || null, email, passwordHash, role: 'user' });

    const payload = { sub: user.id, role: user.role };
    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

    return res.status(201).json({ user: sanitizeUser(user), accessToken });
  } catch (err: any) {
    return res.status(500).json({ error: 'signup_failed', detail: err?.message || String(err) });
  }
});

router.post('/login', async (req: any, res: any) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'invalid_credentials' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'invalid_credentials' });
    }

    const payload = { sub: user.id, role: user.role };
    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });

    return res.json({ user: sanitizeUser(user), accessToken });
  } catch (err: any) {
    return res.status(500).json({ error: 'login_failed', detail: err?.message || String(err) });
  }
});

module.exports = router;
