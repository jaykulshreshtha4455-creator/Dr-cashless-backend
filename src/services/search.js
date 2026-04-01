'use strict';

/**
 * Build a parameterised SQL query for hospital search.
 *
 * Applies JOINs on hospital_insurance_map and hospital_speciality_map only
 * when the corresponding filter parameters are present, avoiding cross-products.
 *
 * @param {object} filters
 * @param {string|number} [filters.city_id]
 * @param {string|number} [filters.insurance_company_id]
 * @param {string|number} [filters.tpa_id]
 * @param {string|number} [filters.speciality_id]
 * @param {string|number} [filters.complaint_id]
 * @returns {{ sql: string, params: any[] }}
 */
function buildHospitalSearchQuery(filters = {}) {
  const {
    city_id,
    insurance_company_id,
    tpa_id,
    speciality_id,
    complaint_id,
  } = filters;

  const needsInsuranceJoin = insurance_company_id || tpa_id;
  const needsSpecialityJoin = speciality_id || complaint_id;

  let sql = `
    SELECT DISTINCT
      h.id,
      h.name,
      h.address,
      h.contact_number,
      h.tpa_desk_number,
      h.is_cashless,
      c.name AS city_name,
      d.name AS district_name,
      s.name AS state_name
    FROM hospitals h
    INNER JOIN cities    c ON c.id = h.city_id
    INNER JOIN districts d ON d.id = c.district_id
    INNER JOIN states    s ON s.id = d.state_id
  `;

  if (needsInsuranceJoin) {
    sql += `
    INNER JOIN hospital_insurance_map him ON him.hospital_id = h.id
    `;
  }

  if (needsSpecialityJoin) {
    sql += `
    INNER JOIN hospital_speciality_map hsm ON hsm.hospital_id = h.id
    `;
  }

  if (complaint_id) {
    sql += `
    INNER JOIN complaints comp ON comp.id = ? AND comp.speciality_id = hsm.speciality_id
    `;
  }

  const conditions = ['h.is_active = 1'];
  const params = [];

  // Prepend complaint_id param if needed (it was used in FROM/JOIN above)
  if (complaint_id) {
    params.push(complaint_id);
  }

  if (city_id) {
    conditions.push('h.city_id = ?');
    params.push(city_id);
  }

  if (insurance_company_id) {
    conditions.push('him.insurance_company_id = ?');
    params.push(insurance_company_id);
  }

  if (tpa_id) {
    conditions.push('him.tpa_id = ?');
    params.push(tpa_id);
  }

  if (speciality_id) {
    conditions.push('hsm.speciality_id = ?');
    params.push(speciality_id);
  }

  sql += ' WHERE ' + conditions.join(' AND ');
  sql += ' ORDER BY h.name ASC LIMIT 100';

  return { sql, params };
}

/**
 * Build a parameterised SQL query for OPD (doctor) search.
 *
 * @param {object} filters
 * @param {string|number} [filters.speciality_id]
 * @param {string|number} [filters.city_id]
 * @param {string}        [filters.has_insurance]  "1" or "true"
 * @param {string|number} [filters.insurance_company_id]
 * @param {string|number} [filters.tpa_id]
 * @returns {{ sql: string, params: any[] }}
 */
function buildOpdSearchQuery(filters = {}) {
  const {
    speciality_id,
    city_id,
    has_insurance,
    insurance_company_id,
    tpa_id,
  } = filters;

  let sql = `
    SELECT
      d.id,
      d.name,
      d.qualification,
      d.accepts_insurance,
      sp.name  AS speciality_name,
      c.name   AS city_name,
      h.name   AS hospital_name,
      h.address AS hospital_address,
      ic.name  AS insurance_company_name,
      t.name   AS tpa_name
    FROM doctors d
    LEFT JOIN specialities       sp ON sp.id = d.speciality_id
    LEFT JOIN cities             c  ON c.id  = d.city_id
    LEFT JOIN hospitals          h  ON h.id  = d.hospital_id
    LEFT JOIN insurance_companies ic ON ic.id = d.insurance_company_id
    LEFT JOIN tpas               t  ON t.id  = d.tpa_id
  `;

  const conditions = ['d.is_active = 1'];
  const params = [];

  if (speciality_id) {
    conditions.push('d.speciality_id = ?');
    params.push(speciality_id);
  }

  if (city_id) {
    conditions.push('d.city_id = ?');
    params.push(city_id);
  }

  if (has_insurance === '1' || has_insurance === 'true') {
    conditions.push('d.accepts_insurance = 1');
  }

  if (insurance_company_id) {
    conditions.push('d.insurance_company_id = ?');
    params.push(insurance_company_id);
  }

  if (tpa_id) {
    conditions.push('d.tpa_id = ?');
    params.push(tpa_id);
  }

  sql += ' WHERE ' + conditions.join(' AND ');
  sql += ' ORDER BY d.name ASC LIMIT 100';

  return { sql, params };
}

module.exports = { buildHospitalSearchQuery, buildOpdSearchQuery };
