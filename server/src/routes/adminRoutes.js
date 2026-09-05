const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes in admin require 'admin' role
router.use(authenticate, authorize('admin'));

router.get('/stats', adminController.getDashboardStats);
router.get('/doctors', adminController.getDoctors);
router.post('/doctors', adminController.addDoctor);
router.put('/doctors/:id', adminController.updateDoctor);
router.delete('/doctors/:id', adminController.deleteDoctor);

router.get('/patients', adminController.getPatients);
router.delete('/patients/:id', adminController.deletePatient);

router.get('/appointments', adminController.getAllAppointments);

module.exports = router;
