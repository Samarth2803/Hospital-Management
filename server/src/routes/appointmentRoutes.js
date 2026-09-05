const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');

// Check available slots for a doctor on a specific date (open to all authenticated or public)
router.get('/slots', appointmentController.getAvailableSlots);

// Public / Patient view of all available doctors
router.get('/doctors', adminController.getDoctors);

// Protected routes
router.post('/', authenticate, appointmentController.bookAppointment);
router.get('/:id', authenticate, appointmentController.getAppointmentDetails);
router.post('/:id/cancel', authenticate, appointmentController.cancelAppointment);

module.exports = router;
