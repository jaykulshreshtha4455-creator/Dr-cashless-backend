'use strict';

const pool = require('../config/db');
const { buildHospitalSearchQuery } = require('../services/search');

/**
 * GET /api/hospitals/search
 * Query params: city_id, insurance_company_id, tpa_id, speciality_id, complaint_id
 */
async function searchHospitals(req, res, next) {
  try {
    const filters = {
      city_id:              req.query.city_id              || null,
      insurance_company_id: req.query.insurance_company_id || null,
      tpa_id:               req.query.tpa_id               || null,
      speciality_id:        req.query.speciality_id        || null,
      complaint_id:         req.query.complaint_id         || null,
    };

    const { sql, params } = buildHospitalSearchQuery(filters);
    const [rows] = await pool.execute(sql, params);

    return res.status(200).json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/hospitals/:id
 * Returns a single hospital with its insurance and speciality mappings.
 */
async function getHospitalById(req, res, next) {
  try {
    const { id } = req.params;

    // Fetch hospital core info
    const [hospitalRows] = await pool.execute(
      `SELECT
         h.id,
         h.name,
         h.address,
         h.contact_number,
         h.tpa_desk_number,
         h.is_cashless,
         h.is_active,
         c.name  AS city_name,
         d.name  AS district_name,
         s.name  AS state_name
       FROM hospitals h
       INNER JOIN cities    c ON c.id = h.city_id
       INNER JOIN districts d ON d.id = c.district_id
       INNER JOIN states    s ON s.id = d.state_id
       WHERE h.id = ? AND h.is_active = 1`,
      [id]
    );

    if (hospitalRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Hospital not found' });
    }

    const hospital = hospitalRows[0];

    // Fetch insurance companies accepted
    const [insuranceRows] = await pool.execute(
      `SELECT
         ic.id   AS insurance_company_id,
         ic.name AS insurance_company_name,
         t.id    AS tpa_id,
         t.name  AS tpa_name
       FROM hospital_insurance_map him
       INNER JOIN insurance_companies ic ON ic.id = him.insurance_company_id
       LEFT  JOIN tpas               t  ON t.id  = him.tpa_id
       WHERE him.hospital_id = ?`,
      [id]
    );

    // Fetch specialities
    const [specialityRows] = await pool.execute(
      `SELECT
         sp.id   AS speciality_id,
         sp.name AS speciality_name,
         sp.category
       FROM hospital_speciality_map hsm
       INNER JOIN specialities sp ON sp.id = hsm.speciality_id
       WHERE hsm.hospital_id = ?`,
      [id]
    );

    hospital.insurance = insuranceRows;
    hospital.specialities = specialityRows;

    return res.status(200).json({ success: true, data: hospital });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/hospitals
 * body: { name, city_id, address, contact_number, tpa_desk_number, is_cashless, is_active }
 */
async function createHospital(req, res, next) {
  try {
    const { name, city_id, address, contact_number, tpa_desk_number, is_cashless = 1, is_active = 1 } = req.body;

    if (!name || !city_id) {
      return res.status(400).json({ success: false, message: 'name and city_id are required' });
    }

    const [result] = await pool.execute(
      `INSERT INTO hospitals (name, city_id, address, contact_number, tpa_desk_number, is_cashless, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, city_id, address || null, contact_number || null, tpa_desk_number || null, is_cashless, is_active]
    );

    return res.status(201).json({ success: true, message: 'Created', id: result.insertId });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/hospitals/:id
 * body: { name, city_id, address, contact_number, tpa_desk_number, is_cashless, is_active } (partial ok)
 */
async function updateHospital(req, res, next) {
  try {
    const { id } = req.params;
    const { name, city_id, address, contact_number, tpa_desk_number, is_cashless, is_active } = req.body;

    // Build dynamic SET clause from provided fields only
    const fields = [];
    const values = [];

    if (name          !== undefined) { fields.push('name = ?');            values.push(name); }
    if (city_id       !== undefined) { fields.push('city_id = ?');         values.push(city_id); }
    if (address       !== undefined) { fields.push('address = ?');         values.push(address); }
    if (contact_number!== undefined) { fields.push('contact_number = ?');  values.push(contact_number); }
    if (tpa_desk_number!==undefined) { fields.push('tpa_desk_number = ?'); values.push(tpa_desk_number); }
    if (is_cashless   !== undefined) { fields.push('is_cashless = ?');     values.push(is_cashless); }
    if (is_active     !== undefined) { fields.push('is_active = ?');       values.push(is_active); }

    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields provided to update' });
    }

    values.push(id);
    const [result] = await pool.execute(
      `UPDATE hospitals SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Hospital not found' });
    }

    return res.status(200).json({ success: true, message: 'Updated' });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/hospitals/:id
 * Soft delete — sets is_active = 0
 */
async function deleteHospital(req, res, next) {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'UPDATE hospitals SET is_active = 0 WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Hospital not found' });
    }

    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { searchHospitals, getHospitalById, createHospital, updateHospital, deleteHospital };
