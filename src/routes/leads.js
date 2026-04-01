'use strict';

const { Router } = require('express');
const { body } = require('express-validator');
const { getACall, insuranceQuote } = require('../controllers/leadsController');

const router = Router();

// POST /api/leads/get-a-call
router.post(
  '/get-a-call',
  [
    body('name').trim().notEmpty().withMessage('name is required').isLength({ max: 100 }).withMessage('name too long'),
    body('mobile')
      .trim()
      .notEmpty().withMessage('mobile is required')
      .matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number'),
    body('city_id').optional().isInt({ min: 1 }).withMessage('city_id must be a positive integer'),
    body('insurance_company_id').optional().isInt({ min: 1 }).withMessage('insurance_company_id must be a positive integer'),
    body('tpa_id').optional().isInt({ min: 1 }).withMessage('tpa_id must be a positive integer'),
  ],
  getACall
);

// POST /api/leads/insurance-quote
router.post(
  '/insurance-quote',
  [
    body('name').trim().notEmpty().withMessage('name is required').isLength({ max: 100 }).withMessage('name too long'),
    body('mobile')
      .trim()
      .notEmpty().withMessage('mobile is required')
      .matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit Indian mobile number'),
    body('policy_type').trim().notEmpty().withMessage('policy_type is required').isLength({ max: 50 }),
    body('ailment').trim().notEmpty().withMessage('ailment is required').isLength({ max: 50 }),
    body('city_id').optional().isInt({ min: 1 }).withMessage('city_id must be a positive integer'),
    body('insurance_company_id').optional().isInt({ min: 1 }).withMessage('insurance_company_id must be a positive integer'),
    body('tpa_id').optional().isInt({ min: 1 }).withMessage('tpa_id must be a positive integer'),
  ],
  insuranceQuote
);

module.exports = router;
