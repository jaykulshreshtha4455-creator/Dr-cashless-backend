'use strict';

const pool = require('../config/db');

/** GET /api/master/states */
async function getStates(req, res, next) {
  try {
    const [rows] = await pool.execute('SELECT id, name FROM states ORDER BY name ASC');
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

/** GET /api/master/districts/:state_id */
async function getDistricts(req, res, next) {
  try {
    const { state_id } = req.params;
    const [rows] = await pool.execute(
      'SELECT id, name FROM districts WHERE state_id = ? ORDER BY name ASC',
      [state_id]
    );
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

/** GET /api/master/cities/:district_id */
async function getCities(req, res, next) {
  try {
    const { district_id } = req.params;
    const [rows] = await pool.execute(
      'SELECT id, name FROM cities WHERE district_id = ? ORDER BY name ASC',
      [district_id]
    );
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

/** GET /api/master/insurance-companies */
async function getInsuranceCompanies(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, logo_url FROM insurance_companies WHERE is_active = 1 ORDER BY name ASC'
    );
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

/** GET /api/master/tpas/:insurance_id */
async function getTpas(req, res, next) {
  try {
    const { insurance_id } = req.params;
    const [rows] = await pool.execute(
      'SELECT id, name FROM tpas WHERE insurance_company_id = ? AND is_active = 1 ORDER BY name ASC',
      [insurance_id]
    );
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

/** GET /api/master/specialities */
async function getSpecialities(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, category, icon_url FROM specialities ORDER BY name ASC'
    );
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

/** GET /api/master/complaints/:speciality_id */
async function getComplaints(req, res, next) {
  try {
    const { speciality_id } = req.params;
    const [rows] = await pool.execute(
      'SELECT id, name FROM complaints WHERE speciality_id = ? ORDER BY name ASC',
      [speciality_id]
    );
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

// ── Insurance Companies CRUD ──────────────────────────────────

/** POST /api/master/insurance-companies */
async function createInsuranceCompany(req, res, next) {
  try {
    const { name, logo_url, is_active = 1 } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'name is required' });

    const [result] = await pool.execute(
      'INSERT INTO insurance_companies (name, logo_url, is_active) VALUES (?, ?, ?)',
      [name, logo_url || null, is_active]
    );
    return res.status(201).json({ success: true, message: 'Created', id: result.insertId });
  } catch (err) { next(err); }
}

/** PUT /api/master/insurance-companies/:id */
async function updateInsuranceCompany(req, res, next) {
  try {
    const { name, logo_url, is_active } = req.body;
    const fields = []; const values = [];

    if (name      !== undefined) { fields.push('name = ?');      values.push(name); }
    if (logo_url  !== undefined) { fields.push('logo_url = ?');  values.push(logo_url); }
    if (is_active !== undefined) { fields.push('is_active = ?'); values.push(is_active); }

    if (!fields.length) return res.status(400).json({ success: false, message: 'No fields to update' });

    values.push(req.params.id);
    const [result] = await pool.execute(
      `UPDATE insurance_companies SET ${fields.join(', ')} WHERE id = ?`, values
    );
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Not found' });
    return res.status(200).json({ success: true, message: 'Updated' });
  } catch (err) { next(err); }
}

/** DELETE /api/master/insurance-companies/:id */
async function deleteInsuranceCompany(req, res, next) {
  try {
    const [result] = await pool.execute(
      'UPDATE insurance_companies SET is_active = 0 WHERE id = ?', [req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Not found' });
    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (err) { next(err); }
}

// ── TPAs CRUD ─────────────────────────────────────────────────

/** POST /api/master/tpas */
async function createTpa(req, res, next) {
  try {
    const { name, insurance_company_id, is_active = 1 } = req.body;
    if (!name || !insurance_company_id) {
      return res.status(400).json({ success: false, message: 'name and insurance_company_id are required' });
    }
    const [result] = await pool.execute(
      'INSERT INTO tpas (name, insurance_company_id, is_active) VALUES (?, ?, ?)',
      [name, insurance_company_id, is_active]
    );
    return res.status(201).json({ success: true, message: 'Created', id: result.insertId });
  } catch (err) { next(err); }
}

/** PUT /api/master/tpas/:id */
async function updateTpa(req, res, next) {
  try {
    const { name, insurance_company_id, is_active } = req.body;
    const fields = []; const values = [];

    if (name                 !== undefined) { fields.push('name = ?');                 values.push(name); }
    if (insurance_company_id !== undefined) { fields.push('insurance_company_id = ?'); values.push(insurance_company_id); }
    if (is_active            !== undefined) { fields.push('is_active = ?');            values.push(is_active); }

    if (!fields.length) return res.status(400).json({ success: false, message: 'No fields to update' });

    values.push(req.params.id);
    const [result] = await pool.execute(
      `UPDATE tpas SET ${fields.join(', ')} WHERE id = ?`, values
    );
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Not found' });
    return res.status(200).json({ success: true, message: 'Updated' });
  } catch (err) { next(err); }
}

/** DELETE /api/master/tpas/:id */
async function deleteTpa(req, res, next) {
  try {
    const [result] = await pool.execute(
      'UPDATE tpas SET is_active = 0 WHERE id = ?', [req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Not found' });
    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (err) { next(err); }
}

// ── Cities CRUD ───────────────────────────────────────────────

/** POST /api/master/cities */
async function createCity(req, res, next) {
  try {
    const { name, district_id } = req.body;
    if (!name || !district_id) {
      return res.status(400).json({ success: false, message: 'name and district_id are required' });
    }
    const [result] = await pool.execute(
      'INSERT INTO cities (name, district_id) VALUES (?, ?)', [name, district_id]
    );
    return res.status(201).json({ success: true, message: 'Created', id: result.insertId });
  } catch (err) { next(err); }
}

/** DELETE /api/master/cities/:id */
async function deleteCity(req, res, next) {
  try {
    const [result] = await pool.execute('DELETE FROM cities WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Not found' });
    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (err) { next(err); }
}

// ── Districts CRUD ────────────────────────────────────────────

/** POST /api/master/districts */
async function createDistrict(req, res, next) {
  try {
    const { name, state_id } = req.body;
    if (!name || !state_id) {
      return res.status(400).json({ success: false, message: 'name and state_id are required' });
    }
    const [result] = await pool.execute(
      'INSERT INTO districts (name, state_id) VALUES (?, ?)', [name, state_id]
    );
    return res.status(201).json({ success: true, message: 'Created', id: result.insertId });
  } catch (err) { next(err); }
}

/** DELETE /api/master/districts/:id */
async function deleteDistrict(req, res, next) {
  try {
    const [result] = await pool.execute('DELETE FROM districts WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Not found' });
    return res.status(200).json({ success: true, message: 'Deleted' });
  } catch (err) { next(err); }
}

module.exports = {
  getStates,
  getDistricts,
  getCities,
  getInsuranceCompanies,
  getTpas,
  getSpecialities,
  getComplaints,
  createInsuranceCompany,
  updateInsuranceCompany,
  deleteInsuranceCompany,
  createTpa,
  updateTpa,
  deleteTpa,
  createCity,
  deleteCity,
  createDistrict,
  deleteDistrict,
};
