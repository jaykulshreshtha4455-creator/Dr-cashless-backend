'use strict';

const { Router } = require('express');
const adminAuth = require('../middleware/adminAuth');
const {
  searchHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  deleteHospital,
} = require('../controllers/hospitalsController');

const router = Router();

// ── Public (READ) ─────────────────────────────────────────────
// GET /api/hospitals/search?city_id=&insurance_company_id=&tpa_id=&speciality_id=&complaint_id=
router.get('/search', searchHospitals);

// GET /api/hospitals/:id
router.get('/:id', getHospitalById);

// ── Admin (WRITE) ─────────────────────────────────────────────
// POST /api/hospitals
router.post('/', adminAuth, createHospital);

// PUT /api/hospitals/:id
router.put('/:id', adminAuth, updateHospital);

// DELETE /api/hospitals/:id
router.delete('/:id', adminAuth, deleteHospital);

module.exports = router;
