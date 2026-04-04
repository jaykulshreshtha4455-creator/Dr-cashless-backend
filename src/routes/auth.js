'use strict';

const { Router } = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../middleware/auth');
const { sendOtp, verifyOtp, getMe, adminLogin } = require('../controllers/authController');

const router = Router();

// POST /api/auth/send-otp
router.post(
  '/send-otp',
  [
    body('mobile')
      .trim()
      .notEmpty().withMessage('mobile is required')
      .matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number'),
  ],
  sendOtp
);

// POST /api/auth/verify-otp
router.post(
  '/verify-otp',
  [
    body('mobile')
      .trim()
      .notEmpty().withMessage('mobile is required')
      .matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number'),
    body('otp')
      .trim()
      .notEmpty().withMessage('otp is required')
      .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
      .isNumeric().withMessage('OTP must be numeric'),
  ],
  verifyOtp
);

// GET /api/auth/me  (protected)
router.get('/me', authMiddleware, getMe);

// POST /api/auth/admin-login
router.post('/admin-login', adminLogin);

module.exports = router;
