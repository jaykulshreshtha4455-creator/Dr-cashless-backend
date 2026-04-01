'use strict';

const { validationResult } = require('express-validator');
const pool = require('../config/db');
const { uploadBuffer } = require('../services/upload');

/**
 * POST /api/reimbursement/submit
 * Multipart form: 7 file fields + text fields.
 * auth required.
 */
async function submitReimbursement(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const {
      patient_name,
      mobile,
      email,
      hospital_name,
      hospital_address,
      hospital_contact,
      tpa_desk_number,
      admission_date,
      discharge_date,
    } = req.body;

    const files = req.files || {};

    // Upload each document to Cloudinary (if provided)
    const folder = `dr-cashless/reimbursements/${req.user.id}`;

    async function uploadField(fieldName) {
      if (files[fieldName] && files[fieldName][0]) {
        const file = files[fieldName][0];
        const result = await uploadBuffer(file.buffer, folder, 'auto');
        return result.url;
      }
      return null;
    }

    const [
      mediclaim_card_url,
      hospital_bill_url,
      medicine_bill_url,
      pathology_bill_url,
      pathology_report_url,
      bank_cheque_url,
      pan_card_url,
    ] = await Promise.all([
      uploadField('mediclaim_card'),
      uploadField('hospital_bill'),
      uploadField('medicine_bill'),
      uploadField('pathology_bill'),
      uploadField('pathology_report'),
      uploadField('bank_cheque'),
      uploadField('pan_card'),
    ]);

    const [result] = await pool.execute(
      `INSERT INTO reimbursement_requests
         (user_id, patient_name, mobile, email, hospital_name, hospital_address,
          hospital_contact, tpa_desk_number, admission_date, discharge_date,
          mediclaim_card_url, hospital_bill_url, medicine_bill_url,
          pathology_bill_url, pathology_report_url, bank_cheque_url, pan_card_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        patient_name || null,
        mobile || null,
        email || null,
        hospital_name || null,
        hospital_address || null,
        hospital_contact || null,
        tpa_desk_number || null,
        admission_date || null,
        discharge_date || null,
        mediclaim_card_url,
        hospital_bill_url,
        medicine_bill_url,
        pathology_bill_url,
        pathology_report_url,
        bank_cheque_url,
        pan_card_url,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Reimbursement request submitted successfully',
      id: result.insertId,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/reimbursement/my
 * Returns all reimbursement requests for the authenticated user.
 * auth required.
 */
async function getMyReimbursements(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT
         id, patient_name, mobile, email, hospital_name, hospital_address,
         hospital_contact, tpa_desk_number, admission_date, discharge_date,
         mediclaim_card_url, hospital_bill_url, medicine_bill_url,
         pathology_bill_url, pathology_report_url, bank_cheque_url, pan_card_url,
         status, created_at
       FROM reimbursement_requests
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
}

module.exports = { submitReimbursement, getMyReimbursements };
