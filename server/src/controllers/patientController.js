const db = require('../config/db');

exports.getPatientProfile = (req, res) => {
  try {
    const patientId = req.patient ? req.patient.id : null;
    if (!patientId) {
      return res.status(404).json({ message: 'Patient profile not found.' });
    }

    const patient = db.prepare(`
      SELECT 
        p.*, u.name, u.email, u.phone, u.created_at
      FROM patients p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `).get(patientId);

    return res.json({ patient });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch patient profile.', error: err.message });
  }
};

exports.updatePatientProfile = (req, res) => {
  try {
    const patientId = req.patient ? req.patient.id : null;
    if (!patientId) {
      return res.status(404).json({ message: 'Patient profile not found.' });
    }

    const {
      name,
      phone,
      dob,
      gender,
      blood_group,
      address,
      city,
      pincode,
      emergency_contact,
      allergies,
      medical_history
    } = req.body;

    const patient = db.prepare('SELECT user_id FROM patients WHERE id = ?').get(patientId);

    const tx = db.transaction(() => {
      if (name || phone !== undefined) {
        db.prepare(`
          UPDATE users
          SET name = COALESCE(?, name), phone = COALESCE(?, phone)
          WHERE id = ?
        `).run(name ? name.trim() : null, phone, patient.user_id);
      }

      db.prepare(`
        UPDATE patients
        SET 
          dob = COALESCE(?, dob),
          gender = COALESCE(?, gender),
          blood_group = COALESCE(?, blood_group),
          address = COALESCE(?, address),
          city = COALESCE(?, city),
          pincode = COALESCE(?, pincode),
          emergency_contact = COALESCE(?, emergency_contact),
          allergies = COALESCE(?, allergies),
          medical_history = COALESCE(?, medical_history)
        WHERE id = ?
      `).run(
        dob,
        gender,
        blood_group,
        address,
        city,
        pincode,
        emergency_contact,
        allergies,
        medical_history,
        patientId
      );
    });

    tx();

    return res.json({ message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('Patient update error:', err);
    return res.status(500).json({ message: 'Failed to update patient profile.', error: err.message });
  }
};

exports.getMyAppointments = (req, res) => {
  try {
    const patientId = req.patient ? req.patient.id : null;
    if (!patientId) {
      return res.status(404).json({ message: 'Patient profile not found.' });
    }

    const appointments = db.prepare(`
      SELECT 
        a.id, a.patient_id, a.doctor_id, a.department_id, a.appointment_date,
        a.time_slot, a.reason, a.status, a.cancellation_reason, a.doctor_notes,
        a.diagnosis, a.prescription, a.created_at,
        u_doc.name as doctor_name, u_doc.phone as doctor_phone,
        doc.specialization, doc.qualification, doc.room_number, doc.consultation_fee,
        dept.name as department_name, dept.code as department_code, dept.opd_floor
      FROM appointments a
      JOIN doctors doc ON a.doctor_id = doc.id
      JOIN users u_doc ON doc.user_id = u_doc.id
      JOIN departments dept ON a.department_id = dept.id
      WHERE a.patient_id = ?
      ORDER BY a.appointment_date DESC, a.time_slot ASC
    `).all(patientId);

    return res.json({ appointments });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch appointments.', error: err.message });
  }
};
