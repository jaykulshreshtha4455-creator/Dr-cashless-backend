'use strict';

const { Router } = require('express');
const { searchOpd, getOpdSpecialities } = require('../controllers/opdController');

const router = Router();

// GET /api/opd/search?speciality_id=&city_id=&has_insurance=&insurance_company_id=&tpa_id=
router.get('/search', searchOpd);

// GET /api/opd/specialities
router.get('/specialities', getOpdSpecialities);

module.exports = router;
