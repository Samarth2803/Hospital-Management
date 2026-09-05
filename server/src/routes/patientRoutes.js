const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { authenticate, authorize } = require('../middleware/auth');

// All patient routes require 'patient' role
router.use(authenticate, authorize('patient'));

router.get('/profile', patientController.getPatientProfile);
router.put('/profile', patientController.updatePatientProfile);
router.get('/appointments', patientController.getMyAppointments);

module.exports = router;
