'use strict';

const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const pool = require('../config/db');
const { sendOTP } = require('../services/otp');

/**
 * POST /api/auth/send-otp
 * body: { mobile }
 * Generates a 6-digit OTP, upserts into users table, sends via MSG91.
 */
async function sendOtp(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { mobile } = req.body;

    // Generate OTP and send via MSG91
    const otp = await sendOTP(mobile);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Upsert user: insert if not exists, otherwise update OTP fields
    await pool.execute(
      `INSERT INTO users (mobile, otp, otp_expires_at)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE otp = VALUES(otp), otp_expires_at = VALUES(otp_expires_at), is_verified = 0`,
      [mobile, otp, expiresAt]
    );

    return res.status(200).json({ success: true, message: 'OTP sent successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/verify-otp
 * body: { mobile, otp }
 * Verifies OTP + expiry, marks is_verified=1, clears otp fields, returns JWT.
 */
async function verifyOtp(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { mobile, otp } = req.body;

    const [rows] = await pool.execute(
      'SELECT id, name, otp, otp_expires_at, is_verified FROM users WHERE mobile = ?',
      [mobile]
    );

    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Mobile number not found. Please request an OTP first.' });
    }

    const user = rows[0];

    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    if (!user.otp_expires_at || new Date() > new Date(user.otp_expires_at)) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    // Mark verified, clear OTP
    await pool.execute(
      'UPDATE users SET is_verified = 1, otp = NULL, otp_expires_at = NULL WHERE id = ?',
      [user.id]
    );

    const token = jwt.sign(
      { id: user.id, mobile },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
    );

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      token,
      user: { id: user.id, name: user.name, mobile },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 * auth required — returns user profile from DB.
 */
async function getMe(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, mobile, is_verified, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({ success: true, user: rows[0] });
  } catch (err) {
    next(err);
  }
}

module.exports = { sendOtp, verifyOtp, getMe, adminLogin };

/**
 * POST /api/auth/admin-login
 * body: { username, password }
 * Checks against ADMIN_USERNAME / ADMIN_PASSWORD env vars.
 * Returns JWT with role: 'admin'.
 */
async function adminLogin(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'username and password are required' });
    }

    const validUser = process.env.ADMIN_USERNAME || 'admin';
    const validPass = process.env.ADMIN_PASSWORD;

    if (!validPass) {
      return res.status(500).json({ success: false, message: 'Admin password not configured on server' });
    }

    if (username !== validUser || password !== validPass) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      role: 'admin',
    });
  } catch (err) {
    next(err);
  }
}
