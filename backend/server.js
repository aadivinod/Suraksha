const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const firRoutes = require('./routes/firRoutes');
const authRoutes = require('./routes/auth');
const criminalRoutes = require('./routes/criminalRoutes');
const analyticsRoutes = require('./routes/analyticRoutes');




app.use('/api/fir', firRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/criminals', criminalRoutes);
app.use('/api', analyticsRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
