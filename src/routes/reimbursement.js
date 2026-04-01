'use strict';

const { Router } = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../middleware/auth');
const { reimbursementUpload } = require('../middleware/upload');
const { submitReimbursement, getMyReimbursements } = require('../controllers/reimbursementController');

const router = Router();

// All reimbursement routes require authentication
router.use(authMiddleware);

// POST /api/reimbursement/submit
router.post(
  '/submit',
  reimbursementUpload,
  [
    body('patient_name').optional().trim().isLength({ max: 100 }).withMessage('patient_name too long'),
    body('mobile')
      .optional()
      .trim()
      .matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
    body('email').optional().trim().isEmail().withMessage('Enter a valid email address'),
    body('admission_date').optional().isISO8601().withMessage('admission_date must be a valid date (YYYY-MM-DD)'),
    body('discharge_date').optional().isISO8601().withMessage('discharge_date must be a valid date (YYYY-MM-DD)'),
  ],
  submitReimbursement
);

// GET /api/reimbursement/my
router.get('/my', getMyReimbursements);

module.exports = router;
