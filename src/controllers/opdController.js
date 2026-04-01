'use strict';

const pool = require('../config/db');
const { buildOpdSearchQuery } = require('../services/search');

/**
 * GET /api/opd/search
 * Query params: speciality_id, city_id, has_insurance, insurance_company_id, tpa_id
 */
async function searchOpd(req, res, next) {
  try {
    const filters = {
      speciality_id:        req.query.speciality_id        || null,
      city_id:              req.query.city_id              || null,
      has_insurance:        req.query.has_insurance        || null,
      insurance_company_id: req.query.insurance_company_id || null,
      tpa_id:               req.query.tpa_id               || null,
    };

    const { sql, params } = buildOpdSearchQuery(filters);
    const [rows] = await pool.execute(sql, params);

    return res.status(200).json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/opd/specialities
 * Returns all specialities — convenience endpoint for OPD search UI.
 */
async function getOpdSpecialities(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, category, icon_url FROM specialities ORDER BY name ASC'
    );
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
}

module.exports = { searchOpd, getOpdSpecialities };
