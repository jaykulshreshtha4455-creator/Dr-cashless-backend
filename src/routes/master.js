'use strict';

const { Router } = require('express');
const {
  getStates,
  getDistricts,
  getCities,
  getInsuranceCompanies,
  getTpas,
  getSpecialities,
  getComplaints,
} = require('../controllers/masterController');

const router = Router();

// All master data routes are public

router.get('/states', getStates);
router.get('/districts/:state_id', getDistricts);
router.get('/cities/:district_id', getCities);
router.get('/insurance-companies', getInsuranceCompanies);
router.get('/tpas/:insurance_id', getTpas);
router.get('/specialities', getSpecialities);
router.get('/complaints/:speciality_id', getComplaints);

module.exports = router;
