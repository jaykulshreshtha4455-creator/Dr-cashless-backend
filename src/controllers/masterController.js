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

module.exports = {
  getStates,
  getDistricts,
  getCities,
  getInsuranceCompanies,
  getTpas,
  getSpecialities,
  getComplaints,
};
