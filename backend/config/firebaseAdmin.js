// backend/config/firebaseAdmin.js
const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

console.log('FIREBASE-ADMIN loader __dirname =', __dirname);

const saFile = path.join(__dirname, 'serviceAccountKey.json');
console.log('FIREBASE-ADMIN expecting serviceAccountKey.json at:', saFile);
console.log('GOOGLE_APPLICATION_CREDENTIALS env var =', process.env.GOOGLE_APPLICATION_CREDENTIALS || '(not set)');

if (!fs.existsSync(saFile)) {
  console.error('FIREBASE-ADMIN: serviceAccountKey.json NOT FOUND at', saFile);
  throw new Error('Missing serviceAccountKey.json — place it in config/ and restart.');
}

let serviceAccount;
try {
  serviceAccount = require(saFile);
} catch (err) {
  console.error('FIREBASE-ADMIN: Failed to require serviceAccountKey.json:', err.message);
  throw err;
}

// If any admin apps exist, print them and remove them so we re-init cleanly.
if (admin.apps && admin.apps.length > 0) {
  console.log('FIREBASE-ADMIN: existing admin.apps detected:', admin.apps.length);
  admin.apps.forEach((a, i) => {
    try {
      console.log(` - deleting existing app[${i}] name='${a.name}' options.projectId='${a.options?.projectId || '(none)'}'`);
      a.delete();
    } catch (e) {
      console.warn(' - failed to delete app:', e.message);
    }
  });
} else {
  console.log('FIREBASE-ADMIN: no existing admin.apps found');
}

try {
  // initialize with explicit projectId from the service account
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: serviceAccount.project_id
  });

  console.log('serviceAccount.project_id =', serviceAccount.project_id);
  console.log('Firebase Admin initialized. projectId =',
    (admin.app().options && admin.app().options.projectId) || '(none)');
} catch (err) {
  console.error('FIREBASE-ADMIN: initializeApp failed:', err);
  throw err;
}

module.exports = admin;
