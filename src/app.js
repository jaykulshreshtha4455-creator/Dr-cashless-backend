'use strict';

require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const fs      = require('fs');
const path    = require('path');

const db                  = require('./config/db');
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

// ─── Auto-Migration ───────────────────────────────────────────────────────────
async function runMigrations() {
  const schemaPath = path.join(__dirname, '..', 'schema.sql');
  if (!fs.existsSync(schemaPath)) {
    console.warn('[migrate] schema.sql not found — skipping auto-migration');
    return;
  }

  const conn = await db.getConnection();
  try {
    // Check if any of our tables already exist
    const [rows] = await conn.query(
      `SELECT COUNT(*) AS count FROM information_schema.tables
       WHERE table_schema = DATABASE() AND table_name = 'states'`
    );
    if (rows[0].count > 0) {
      console.log('[migrate] Tables already exist — skipping migration');
      return;
    }

    console.log('[migrate] Running schema.sql...');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    // Split on semicolons, skip empty/comment-only lines
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (const stmt of statements) {
      await conn.query(stmt);
    }
    console.log(`[migrate] Done — ${statements.length} statements executed`);
  } finally {
    conn.release();
  }
}

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = Number(process.env.PORT) || 3000;

async function start() {
  try {
    await runMigrations();
  } catch (err) {
    console.error('[migrate] Migration failed:', err.message);
    // Non-fatal — server still starts; tables may already exist
  }

  app.listen(PORT, () => {
    console.log(`[server] Dr. Cashless API listening on port ${PORT}`);
  });
}

start();
app.get('/run-seed', async (req, res) => {
  try {
    require('../seed');
    res.json({ success: true, message: 'Seed started' });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

module.exports = app; // exported for testing
