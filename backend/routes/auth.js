const express = require('express');
const router = express.Router();
const db = require('../config/db'); // adjust path if different

// Route to get role of a user
router.post('/getRole', (req, res) => {
  const { uid } = req.body;
  if (!uid) {
    return res.status(400).json({ error: 'UID is required' });
  }

  const query = 'SELECT role FROM users WHERE firebase_uid = ?';
  db.query(query, [uid], (err, result) => {
    if (err) {
      console.error('Error fetching role:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (result.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json({ role: result[0].role });
  });
});

module.exports = router;
