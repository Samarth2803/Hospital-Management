const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middleware/auth');

// All doctor routes require 'doctor' role
router.use(authenticate, authorize('doctor'));

router.get('/profile', doctorController.getDoctorProfile);
router.get('/appointments', doctorController.getDoctorAppointments);
router.patch('/appointments/:id/status', doctorController.updateAppointmentStatus);
router.post('/appointments/:id/consultation', doctorController.addConsultationRecord);
router.get('/patients', doctorController.getDoctorPatients);
router.get('/patients/:patientId/history', doctorController.getPatientHistory);

module.exports = router;
