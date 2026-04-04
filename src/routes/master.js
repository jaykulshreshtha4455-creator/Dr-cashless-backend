'use strict';

const { Router } = require('express');
const adminAuth = require('../middleware/adminAuth');
const {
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
} = require('../controllers/masterController');

const router = Router();

// ── Public (READ) ─────────────────────────────────────────────
router.get('/states',                    getStates);
router.get('/districts/:state_id',       getDistricts);
router.get('/cities/:district_id',       getCities);
router.get('/insurance-companies',       getInsuranceCompanies);
router.get('/tpas/:insurance_id',        getTpas);
router.get('/specialities',              getSpecialities);
router.get('/complaints/:speciality_id', getComplaints);

// ── Admin (WRITE) ─────────────────────────────────────────────

// Insurance Companies
router.post  ('/insurance-companies',     adminAuth, createInsuranceCompany);
router.put   ('/insurance-companies/:id', adminAuth, updateInsuranceCompany);
router.delete('/insurance-companies/:id', adminAuth, deleteInsuranceCompany);

// TPAs
router.post  ('/tpas',     adminAuth, createTpa);
router.put   ('/tpas/:id', adminAuth, updateTpa);
router.delete('/tpas/:id', adminAuth, deleteTpa);

// Cities
router.post  ('/cities',     adminAuth, createCity);
router.delete('/cities/:id', adminAuth, deleteCity);

// Districts
router.post  ('/districts',     adminAuth, createDistrict);
router.delete('/districts/:id', adminAuth, deleteDistrict);

module.exports = router;
