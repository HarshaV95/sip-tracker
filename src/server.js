const express        = require('express');
const investorRoutes = require('./routes/investorRoutes');
const fundRoutes     = require('./routes/fundRoutes');
const sipRoutes      = require('./routes/sipRoutes');

require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.use('/api/investors', investorRoutes);
app.use('/api/funds',     fundRoutes);
app.use('/api/sips',      sipRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.listen(PORT, () => {
  console.log(`SIP Tracker API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health`);
});
