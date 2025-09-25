const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const authRoutes = require('./routes/auth');
const analyticRoutes = require('./routes/analyticRoutes');
const criminalRoutes = require('./routes/criminalRoutes');
const firRoutes = require('./routes/firRoutes');
const adminRoutes = require('./routes/admin');
const app = express();
app.get('/health', (req, res) => res.json({ ok: true }));
app.get('/debug/firebase', (req, res) => {
  try {
    return res.json({ projectId: (admin.app().options && admin.app().options.projectId) || null });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

app.use(helmet());
app.use(cors());
app.use(express.json());

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/analytics', analyticRoutes);
app.use('/api/criminals', criminalRoutes);
app.use('/api/fir', firRoutes);
app.use('/api/admin', adminRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
