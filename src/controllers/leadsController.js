'use strict';

const { validationResult } = require('express-validator');
const pool = require('../config/db');

/**
 * POST /api/leads/get-a-call
 * body: { name, mobile, city_id?, insurance_company_id?, tpa_id? }
 */
async function getACall(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { name, mobile, city_id, insurance_company_id, tpa_id } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO leads (name, mobile, lead_type, city_id, insurance_company_id, tpa_id)
       VALUES (?, ?, 'get_a_call', ?, ?, ?)`,
      [name, mobile, city_id || null, insurance_company_id || null, tpa_id || null]
    );

    return res.status(201).json({
      success: true,
      message: 'We will call you shortly!',
      id: result.insertId,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/leads/insurance-quote
 * body: { name, mobile, policy_type, ailment, city_id?, insurance_company_id?, tpa_id? }
 */
async function insuranceQuote(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const {
      name,
      mobile,
      policy_type,
      ailment,
      city_id,
      insurance_company_id,
      tpa_id,
    } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO leads (name, mobile, lead_type, policy_type, ailment, city_id, insurance_company_id, tpa_id)
       VALUES (?, ?, 'insurance_quote', ?, ?, ?, ?, ?)`,
      [
        name,
        mobile,
        policy_type || null,
        ailment || null,
        city_id || null,
        insurance_company_id || null,
        tpa_id || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Quote request received. Our team will reach out to you soon!',
      id: result.insertId,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getACall, insuranceQuote };
