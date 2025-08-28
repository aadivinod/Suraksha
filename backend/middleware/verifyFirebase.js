const admin = require('../config/firebaseAdmin');

module.exports = async function verifyFirebaseIdToken(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing Authorization Bearer token' });

  try {
    const decoded = await admin.auth().verifyIdToken(token, true);
    req.firebase = decoded;
    return next();
  } catch (e) {
    // Log the detailed reason
    console.error('verifyIdToken failed:', e.code || e.errorInfo?.code || e.message, e.message);
    return res.status(401).json({ error: e.code || e.errorInfo?.code || 'Invalid/expired Firebase token' });
  }
};
