const db = require('../config/db');

exports.bookAppointment = (req, res) => {
  try {
    const patientId = req.patient ? req.patient.id : null;
    if (!patientId) {
      return res.status(403).json({ message: 'Only registered patients can book appointments.' });
    }

    const { doctor_id, appointment_date, time_slot, reason } = req.body;

    if (!doctor_id || !appointment_date || !time_slot || !reason) {
      return res.status(400).json({ 
        message: 'Doctor ID, appointment date, time slot, and reason for visit are required.' 
      });
    }

    // Verify doctor exists and is active
    const doctor = db.prepare(`
      SELECT d.*, u.name as doctor_name 
      FROM doctors d 
      JOIN users u ON d.user_id = u.id 
      WHERE d.id = ? AND d.is_active = 1
    `).get(doctor_id);

    if (!doctor) {
      return res.status(404).json({ message: 'Selected doctor is currently unavailable or inactive.' });
    }

    // Check slot collision for doctor (exclude cancelled)
    const existingDoctorSlot = db.prepare(`
      SELECT id FROM appointments 
      WHERE doctor_id = ? AND appointment_date = ? AND time_slot = ? AND status != 'cancelled'
    `).get(doctor_id, appointment_date, time_slot);

    if (existingDoctorSlot) {
      return res.status(409).json({ 
        message: `The selected time slot (${time_slot}) for ${doctor.doctor_name} is already booked. Please choose a different slot.` 
      });
    }

    // Check if patient already has an appointment at the same date and slot
    const existingPatientSlot = db.prepare(`
      SELECT id FROM appointments 
      WHERE patient_id = ? AND appointment_date = ? AND time_slot = ? AND status != 'cancelled'
    `).get(patientId, appointment_date, time_slot);

    if (existingPatientSlot) {
      return res.status(409).json({ 
        message: `You already have another active appointment at ${time_slot} on ${appointment_date}.` 
      });
    }

    const result = db.prepare(`
      INSERT INTO appointments (
        patient_id, doctor_id, department_id, appointment_date, time_slot, reason, status
      ) VALUES (?, ?, ?, ?, ?, ?, 'confirmed')
    `).run(patientId, doctor_id, doctor.department_id, appointment_date, time_slot, reason.trim());

    const newAppointment = db.prepare(`
      SELECT 
        a.*, u_doc.name as doctor_name, doc.specialization, doc.room_number, doc.consultation_fee,
        dept.name as department_name, dept.opd_floor
      FROM appointments a
      JOIN doctors doc ON a.doctor_id = doc.id
      JOIN users u_doc ON doc.user_id = u_doc.id
      JOIN departments dept ON a.department_id = dept.id
      WHERE a.id = ?
    `).get(result.lastInsertRowid);

    return res.status(201).json({
      message: 'Appointment booked successfully and confirmed.',
      appointment: newAppointment
    });
  } catch (err) {
    console.error('Booking error:', err);
    return res.status(500).json({ message: 'Failed to book appointment.', error: err.message });
  }
};

exports.cancelAppointment = (req, res) => {
  try {
    const { id } = req.params;
    const { reason = 'Cancelled by user' } = req.body;
    const user = req.user;

    const appointment = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    // Check ownership
    if (user.role === 'patient') {
      if (!req.patient || appointment.patient_id !== req.patient.id) {
        return res.status(403).json({ message: 'You do not have permission to cancel this appointment.' });
      }
    } else if (user.role === 'doctor') {
      if (!req.doctor || appointment.doctor_id !== req.doctor.id) {
        return res.status(403).json({ message: 'You do not have permission to cancel this appointment.' });
      }
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({ message: 'Completed appointments cannot be cancelled.' });
    }

    db.prepare(`
      UPDATE appointments
      SET status = 'cancelled', cancellation_reason = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(reason, id);

    return res.json({ message: 'Appointment cancelled successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to cancel appointment.', error: err.message });
  }
};

exports.getAppointmentDetails = (req, res) => {
  try {
    const { id } = req.params;
    const appointment = db.prepare(`
      SELECT 
        a.*,
        u_pat.name as patient_name, u_pat.email as patient_email, u_pat.phone as patient_phone,
        pat.dob, pat.gender, pat.blood_group, pat.address as patient_address, pat.city, pat.emergency_contact,
        u_doc.name as doctor_name, u_doc.phone as doctor_phone,
        doc.specialization, doc.qualification, doc.room_number, doc.consultation_fee,
        dept.name as department_name, dept.code as department_code, dept.opd_floor
      FROM appointments a
      JOIN patients pat ON a.patient_id = pat.id
      JOIN users u_pat ON pat.user_id = u_pat.id
      JOIN doctors doc ON a.doctor_id = doc.id
      JOIN users u_doc ON doc.user_id = u_doc.id
      JOIN departments dept ON a.department_id = dept.id
      WHERE a.id = ?
    `).get(id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    return res.json({ appointment });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch appointment details.', error: err.message });
  }
};

exports.getAvailableSlots = (req, res) => {
  try {
    const { doctor_id, date } = req.query;
    if (!doctor_id || !date) {
      return res.status(400).json({ message: 'Doctor ID and date are required.' });
    }

    const doctor = db.prepare('SELECT * FROM doctors WHERE id = ?').get(doctor_id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    // Standard clinical slots at D. Y. Patil Hospital OPD
    const defaultSlots = [
      '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
      '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM',
      '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
      '04:00 PM', '04:30 PM', '05:00 PM'
    ];

    // Find slots already booked on that date
    const booked = db.prepare(`
      SELECT time_slot FROM appointments 
      WHERE doctor_id = ? AND appointment_date = ? AND status != 'cancelled'
    `).all(doctor_id, date).map(row => row.time_slot);

    const slotStatus = defaultSlots.map(slot => ({
      slot,
      isAvailable: !booked.includes(slot)
    }));

    return res.json({ slots: slotStatus, bookedSlots: booked });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to calculate available slots.', error: err.message });
  }
};
