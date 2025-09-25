// backend/config/checkServiceAccount.js
const path = require('path');
const fs = require('fs');

const saFile = path.join(__dirname, 'serviceAccountKey.json');

console.log('Checking service account file at:', saFile);
if (!fs.existsSync(saFile)) {
  console.error('MISSING: serviceAccountKey.json not found at that path.');
  process.exit(2);
}

try {
  const raw = fs.readFileSync(saFile, 'utf8');
  const obj = JSON.parse(raw);

  console.log('Keys found in JSON:', Object.keys(obj).join(', '));
  console.log('project_id:', obj.project_id ? obj.project_id : '(MISSING or empty)');
  console.log('client_email present:', !!obj.client_email);
  console.log('private_key looks OK:', typeof obj.private_key === 'string' && obj.private_key.includes('BEGIN PRIVATE KEY') ? 'yes' : 'no');
  process.exit(0);
} catch (err) {
  console.error('Error reading/parsing JSON:', err.message);
  process.exit(3);
}
