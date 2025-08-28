const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verifyFirebaseIdToken = require('../middleware/verifyFirebase');

// GET /api/auth/me → returns current user role
router.get('/me', verifyFirebaseIdToken, (req, res) => {
  const uid = req.firebase.uid;
  const sql = 'SELECT role, name, email FROM users WHERE firebase_uid = ? LIMIT 1';

  db.query(sql, [uid], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (!rows.length) {
      return res.status(404).json({ error: 'User not provisioned' });
    }

    const { role, name, email } = rows[0];
    res.json({ uid, role, name, email });
  });
});

module.exports = router;
