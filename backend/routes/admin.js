// routes/admin.js
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const admin = require('../config/firebaseAdmin');
const verifyFirebaseIdToken = require('../middleware/verifyFirebase');

// Only allow admins
async function requireAdmin(req, res, next) {
  try {
    const [rows] = await db.promise().query(
      'SELECT role FROM users WHERE firebase_uid = ? LIMIT 1',
      [req.firebase.uid]
    );
    if (!rows.length || rows[0].role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admins only' });
    }
    next();
  } catch (e) {
    console.error('DB error:', e);
    res.status(500).json({ error: 'Server error' });
  }
}

router.post('/users', verifyFirebaseIdToken, requireAdmin, async (req, res) => {
  const { email, password, name, role } = req.body;
  const valid = ['admin','inspector','constable'];
  if (!email || !password || !role) return res.status(400).json({ error: 'Email, password, role required' });
  if (!valid.includes(role)) return res.status(400).json({ error: 'Invalid role' });

  try {
    const fbUser = await admin.auth().createUser({ email, password, displayName: name || '' });
    await db.promise().query(
      'INSERT INTO users (firebase_uid, name, email, role) VALUES (?,?,?,?)',
      [fbUser.uid, name || '', email, role]
    );
    res.status(201).json({ message: 'User created', uid: fbUser.uid });
  } catch (e) {
    console.error('Create user failed:', e);
    if (e.code === 'auth/email-already-exists') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
