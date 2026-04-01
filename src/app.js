'use strict';

require('dotenv').config();

const express = require('express');
const cors    = require('cors');

const authRoutes          = require('./routes/auth');
const masterRoutes        = require('./routes/master');
const hospitalsRoutes     = require('./routes/hospitals');
const opdRoutes           = require('./routes/opd');
const reimbursementRoutes = require('./routes/reimbursement');
const leadsRoutes         = require('./routes/leads');
const errorHandler        = require('./middleware/errorHandler');

const app = express();

// ─── CORS ────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Dr. Cashless API is running' });
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/master',        masterRoutes);
app.use('/api/hospitals',     hospitalsRoutes);
app.use('/api/opd',           opdRoutes);
app.use('/api/reimbursement', reimbursementRoutes);
app.use('/api/leads',         leadsRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`[server] Dr. Cashless API listening on port ${PORT}`);
});

module.exports = app; // exported for testing
