'use strict';

const { Router } = require('express');
const { searchHospitals, getHospitalById } = require('../controllers/hospitalsController');

const router = Router();

// GET /api/hospitals/search?city_id=&insurance_company_id=&tpa_id=&speciality_id=&complaint_id=
router.get('/search', searchHospitals);

// GET /api/hospitals/:id
router.get('/:id', getHospitalById);

module.exports = router;
