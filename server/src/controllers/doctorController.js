const db = require('../config/db');

exports.getDoctorProfile = (req, res) => {
  try {
    const doctorId = req.doctor ? req.doctor.id : null;
    if (!doctorId) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const doctor = db.prepare(`
      SELECT 
        d.*, u.name, u.email, u.phone,
        dept.name as department_name, dept.code as department_code, dept.opd_floor
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      JOIN departments dept ON d.department_id = dept.id
      WHERE d.id = ?
    `).get(doctorId);

    return res.json({ doctor });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch doctor profile.', error: err.message });
  }
};

exports.getDoctorAppointments = (req, res) => {
  try {
    const doctorId = req.doctor ? req.doctor.id : null;
    if (!doctorId) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const { date, status } = req.query;

    let query = `
      SELECT 
        a.id, a.patient_id, a.doctor_id, a.department_id, a.appointment_date,
        a.time_slot, a.reason, a.status, a.cancellation_reason, a.doctor_notes,
        a.diagnosis, a.prescription, a.created_at,
        u.name as patient_name, u.email as patient_email, u.phone as patient_phone,
        p.dob, p.gender, p.blood_group, p.allergies, p.medical_history, p.city, p.address
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE a.doctor_id = ?
    `;

    const params = [doctorId];
    if (date) {
      query += ' AND a.appointment_date = ?';
      params.push(date);
    }
    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }

    query += ' ORDER BY a.appointment_date ASC, a.time_slot ASC';

    const appointments = db.prepare(query).all(...params);

    // Compute doctor dashboard quick summary
    const today = new Date().toISOString().split('T')[0];
    const todayCount = db.prepare(`
      SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND appointment_date = ?
    `).get(doctorId, today).count;

    const pendingCount = db.prepare(`
      SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND status = 'pending'
    `).get(doctorId).count;

    const completedCount = db.prepare(`
      SELECT COUNT(*) as count FROM appointments WHERE doctor_id = ? AND status = 'completed'
    `).get(doctorId).count;

    return res.json({
      appointments,
      stats: {
        todayCount,
        pendingCount,
        completedCount,
        totalCount: appointments.length
      }
    });
  } catch (err) {
    console.error('Doctor appointments error:', err);
    return res.status(500).json({ message: 'Failed to fetch doctor appointments.', error: err.message });
  }
};

exports.updateAppointmentStatus = (req, res) => {
  try {
    const doctorId = req.doctor ? req.doctor.id : null;
    const { id } = req.params;
    const { status, cancellation_reason } = req.body;

    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid appointment status.' });
    }

    const appointment = db.prepare('SELECT * FROM appointments WHERE id = ? AND doctor_id = ?').get(id, doctorId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found or not assigned to this doctor.' });
    }

    db.prepare(`
      UPDATE appointments
      SET status = ?, cancellation_reason = COALESCE(?, cancellation_reason), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, cancellation_reason || null, id);

    return res.json({ message: `Appointment marked as ${status}.` });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update appointment status.', error: err.message });
  }
};

exports.addConsultationRecord = (req, res) => {
  try {
    const doctorId = req.doctor ? req.doctor.id : null;
    const { id } = req.params;
    const { doctor_notes, diagnosis, prescription } = req.body;

    if (!doctor_notes && !diagnosis && !prescription) {
      return res.status(400).json({ message: 'At least doctor notes, diagnosis, or prescription must be provided.' });
    }

    const appointment = db.prepare('SELECT * FROM appointments WHERE id = ? AND doctor_id = ?').get(id, doctorId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found or not assigned to you.' });
    }

    const prescriptionString = typeof prescription === 'object' ? JSON.stringify(prescription) : prescription;

    db.prepare(`
      UPDATE appointments
      SET 
        doctor_notes = ?,
        diagnosis = ?,
        prescription = ?,
        status = 'completed',
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(doctor_notes || null, diagnosis || null, prescriptionString || null, id);

    return res.json({
      message: 'Consultation record saved successfully and appointment marked as completed.',
      appointmentId: id
    });
  } catch (err) {
    console.error('Consultation record error:', err);
    return res.status(500).json({ message: 'Failed to save consultation record.', error: err.message });
  }
};

exports.getDoctorPatients = (req, res) => {
  try {
    const doctorId = req.doctor ? req.doctor.id : null;
    if (!doctorId) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    // Patients who have had at least one appointment with this doctor
    const patients = db.prepare(`
      SELECT DISTINCT
        p.id as patient_id, p.dob, p.gender, p.blood_group, p.allergies, p.medical_history,
        p.address, p.city, p.pincode, p.emergency_contact,
        u.name, u.email, u.phone,
        COUNT(a.id) as visit_count,
        MAX(a.appointment_date) as last_visit_date
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE a.doctor_id = ?
      GROUP BY p.id
      ORDER BY last_visit_date DESC
    `).all(doctorId);

    return res.json({ patients });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch patients list.', error: err.message });
  }
};

exports.getPatientHistory = (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = db.prepare(`
      SELECT p.*, u.name, u.email, u.phone
      FROM patients p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `).get(patientId);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    const pastAppointments = db.prepare(`
      SELECT 
        a.id, a.appointment_date, a.time_slot, a.reason, a.status,
        a.doctor_notes, a.diagnosis, a.prescription,
        u_doc.name as doctor_name, doc.specialization,
        dept.name as department_name
      FROM appointments a
      JOIN doctors doc ON a.doctor_id = doc.id
      JOIN users u_doc ON doc.user_id = u_doc.id
      JOIN departments dept ON a.department_id = dept.id
      WHERE a.patient_id = ?
      ORDER BY a.appointment_date DESC
    `).all(patientId);

    return res.json({ patient, pastAppointments });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch patient history.', error: err.message });
  }
};
