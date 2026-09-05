const bcrypt = require('bcryptjs');
const db = require('../config/db');

exports.getDashboardStats = (req, res) => {
  try {
    const totalDoctors = db.prepare('SELECT COUNT(*) as count FROM doctors WHERE is_active = 1').get().count;
    const totalPatients = db.prepare('SELECT COUNT(*) as count FROM patients').get().count;
    const totalAppointments = db.prepare('SELECT COUNT(*) as count FROM appointments').get().count;
    const completedAppointments = db.prepare("SELECT COUNT(*) as count FROM appointments WHERE status = 'completed'").get().count;
    const pendingAppointments = db.prepare("SELECT COUNT(*) as count FROM appointments WHERE status = 'pending'").get().count;
    const confirmedAppointments = db.prepare("SELECT COUNT(*) as count FROM appointments WHERE status = 'confirmed'").get().count;
    const cancelledAppointments = db.prepare("SELECT COUNT(*) as count FROM appointments WHERE status = 'cancelled'").get().count;

    // Calculate estimated revenue from completed appointments
    const revenueRow = db.prepare(`
      SELECT COALESCE(SUM(d.consultation_fee), 0) as total_revenue
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.status = 'completed'
    `).get();

    // Appointments by Department
    const deptDistribution = db.prepare(`
      SELECT dept.name, COUNT(a.id) as appointment_count
      FROM departments dept
      LEFT JOIN appointments a ON dept.id = a.department_id
      GROUP BY dept.id
      ORDER BY appointment_count DESC
    `).all();

    // Recent 6 Appointments
    const recentAppointments = db.prepare(`
      SELECT 
        a.id, a.appointment_date, a.time_slot, a.reason, a.status, a.created_at,
        u_pat.name as patient_name, u_pat.phone as patient_phone,
        u_doc.name as doctor_name, doc.specialization,
        dept.name as department_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users u_pat ON p.user_id = u_pat.id
      JOIN doctors doc ON a.doctor_id = doc.id
      JOIN users u_doc ON doc.user_id = u_doc.id
      JOIN departments dept ON a.department_id = dept.id
      ORDER BY a.id DESC
      LIMIT 6
    `).all();

    return res.json({
      stats: {
        totalDoctors,
        totalPatients,
        totalAppointments,
        completedAppointments,
        pendingAppointments,
        confirmedAppointments,
        cancelledAppointments,
        totalRevenue: revenueRow.total_revenue
      },
      deptDistribution,
      recentAppointments
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ message: 'Failed to fetch admin stats.', error: err.message });
  }
};

exports.getDoctors = (req, res) => {
  try {
    const doctors = db.prepare(`
      SELECT 
        d.id as doctor_id, d.user_id, d.department_id, d.specialization, d.qualification,
        d.experience_years, d.consultation_fee, d.available_days, d.available_time_start,
        d.available_time_end, d.room_number, d.bio, d.is_active,
        u.name, u.email, u.phone,
        dept.name as department_name, dept.code as department_code, dept.opd_floor
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      JOIN departments dept ON d.department_id = dept.id
      ORDER BY d.id ASC
    `).all();

    return res.json({ doctors });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch doctors.', error: err.message });
  }
};

exports.addDoctor = (req, res) => {
  try {
    const {
      name,
      email,
      password = 'doctor123',
      phone,
      department_id,
      specialization,
      qualification,
      experience_years = 1,
      consultation_fee = 500,
      available_days = 'Mon,Tue,Wed,Thu,Fri,Sat',
      available_time_start = '09:00',
      available_time_end = '17:00',
      room_number = 'OPD-101',
      bio = ''
    } = req.body;

    if (!name || !email || !department_id || !specialization || !qualification) {
      return res.status(400).json({ message: 'Name, email, department, specialization, and qualification are required.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim());
    if (existing) {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const password_hash = bcrypt.hashSync(password, salt);

    const tx = db.transaction(() => {
      const userRes = db.prepare(`
        INSERT INTO users (name, email, password_hash, role, phone)
        VALUES (?, ?, ?, 'doctor', ?)
      `).run(name.trim(), email.trim(), password_hash, phone || null);

      const userId = userRes.lastInsertRowid;

      const docRes = db.prepare(`
        INSERT INTO doctors (
          user_id, department_id, specialization, qualification, experience_years,
          consultation_fee, available_days, available_time_start, available_time_end,
          room_number, bio, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `).run(
        userId,
        department_id,
        specialization,
        qualification,
        experience_years,
        consultation_fee,
        available_days,
        available_time_start,
        available_time_end,
        room_number,
        bio
      );

      return { doctorId: docRes.lastInsertRowid, userId };
    });

    const result = tx();

    return res.status(201).json({
      message: 'Doctor added successfully.',
      doctorId: result.doctorId
    });
  } catch (err) {
    console.error('Add doctor error:', err);
    return res.status(500).json({ message: 'Failed to create doctor.', error: err.message });
  }
};

exports.updateDoctor = (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      phone,
      department_id,
      specialization,
      qualification,
      experience_years,
      consultation_fee,
      available_days,
      available_time_start,
      available_time_end,
      room_number,
      bio,
      is_active
    } = req.body;

    const doctor = db.prepare('SELECT * FROM doctors WHERE id = ?').get(id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    const tx = db.transaction(() => {
      if (name || phone !== undefined) {
        db.prepare(`
          UPDATE users 
          SET name = COALESCE(?, name), phone = COALESCE(?, phone)
          WHERE id = ?
        `).run(name ? name.trim() : null, phone, doctor.user_id);
      }

      db.prepare(`
        UPDATE doctors
        SET 
          department_id = COALESCE(?, department_id),
          specialization = COALESCE(?, specialization),
          qualification = COALESCE(?, qualification),
          experience_years = COALESCE(?, experience_years),
          consultation_fee = COALESCE(?, consultation_fee),
          available_days = COALESCE(?, available_days),
          available_time_start = COALESCE(?, available_time_start),
          available_time_end = COALESCE(?, available_time_end),
          room_number = COALESCE(?, room_number),
          bio = COALESCE(?, bio),
          is_active = COALESCE(?, is_active)
        WHERE id = ?
      `).run(
        department_id,
        specialization,
        qualification,
        experience_years,
        consultation_fee,
        available_days,
        available_time_start,
        available_time_end,
        room_number,
        bio,
        is_active,
        id
      );
    });

    tx();

    return res.json({ message: 'Doctor updated successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update doctor.', error: err.message });
  }
};

exports.deleteDoctor = (req, res) => {
  try {
    const { id } = req.params;
    const doctor = db.prepare('SELECT user_id FROM doctors WHERE id = ?').get(id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    // Deleting the user will cascade delete the doctor record and appointments
    db.prepare('DELETE FROM users WHERE id = ?').run(doctor.user_id);

    return res.json({ message: 'Doctor removed successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete doctor.', error: err.message });
  }
};

exports.getPatients = (req, res) => {
  try {
    const patients = db.prepare(`
      SELECT 
        p.id as patient_id, p.user_id, p.dob, p.gender, p.blood_group,
        p.address, p.city, p.pincode, p.emergency_contact, p.allergies, p.medical_history,
        u.name, u.email, u.phone, u.created_at,
        COUNT(a.id) as total_appointments
      FROM patients p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN appointments a ON p.id = a.patient_id
      GROUP BY p.id
      ORDER BY p.id DESC
    `).all();

    return res.json({ patients });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch patients.', error: err.message });
  }
};

exports.deletePatient = (req, res) => {
  try {
    const { id } = req.params;
    const patient = db.prepare('SELECT user_id FROM patients WHERE id = ?').get(id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    db.prepare('DELETE FROM users WHERE id = ?').run(patient.user_id);
    return res.json({ message: 'Patient record deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete patient.', error: err.message });
  }
};

exports.getAllAppointments = (req, res) => {
  try {
    const { status, department_id, doctor_id, date } = req.query;

    let query = `
      SELECT 
        a.id, a.patient_id, a.doctor_id, a.department_id, a.appointment_date,
        a.time_slot, a.reason, a.status, a.cancellation_reason, a.doctor_notes,
        a.diagnosis, a.prescription, a.created_at,
        u_pat.name as patient_name, u_pat.email as patient_email, u_pat.phone as patient_phone,
        pat.blood_group, pat.city as patient_city,
        u_doc.name as doctor_name, doc.specialization, doc.room_number, doc.consultation_fee,
        dept.name as department_name, dept.code as department_code
      FROM appointments a
      JOIN patients pat ON a.patient_id = pat.id
      JOIN users u_pat ON pat.user_id = u_pat.id
      JOIN doctors doc ON a.doctor_id = doc.id
      JOIN users u_doc ON doc.user_id = u_doc.id
      JOIN departments dept ON a.department_id = dept.id
      WHERE 1=1
    `;

    const params = [];
    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }
    if (department_id) {
      query += ' AND a.department_id = ?';
      params.push(department_id);
    }
    if (doctor_id) {
      query += ' AND a.doctor_id = ?';
      params.push(doctor_id);
    }
    if (date) {
      query += ' AND a.appointment_date = ?';
      params.push(date);
    }

    query += ' ORDER BY a.appointment_date DESC, a.time_slot ASC';

    const appointments = db.prepare(query).all(...params);

    return res.json({ appointments });
  } catch (err) {
    console.error('All appointments error:', err);
    return res.status(500).json({ message: 'Failed to fetch appointments.', error: err.message });
  }
};
