const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');

exports.login = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim());
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    let roleData = null;
    if (user.role === 'doctor') {
      roleData = db.prepare(`
        SELECT d.*, dept.name as department_name, dept.code as department_code 
        FROM doctors d 
        JOIN departments dept ON d.department_id = dept.id 
        WHERE d.user_id = ?
      `).get(user.id);
    } else if (user.role === 'patient') {
      roleData = db.prepare('SELECT * FROM patients WHERE user_id = ?').get(user.id);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password_hash, ...userWithoutPassword } = user;

    return res.json({
      message: 'Login successful',
      token,
      user: {
        ...userWithoutPassword,
        profile: roleData
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Internal server error during login.', error: err.message });
  }
};

exports.registerPatient = (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      dob,
      gender,
      blood_group,
      address,
      city = 'Kolhapur',
      pincode = '416003',
      emergency_contact,
      allergies,
      medical_history
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    // Check duplicate
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim());
    if (existing) {
      return res.status(409).json({ message: 'An account with this email address already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const password_hash = bcrypt.hashSync(password, salt);

    // Transaction for user + patient
    const insertTransaction = db.transaction(() => {
      const userRes = db.prepare(`
        INSERT INTO users (name, email, password_hash, role, phone)
        VALUES (?, ?, ?, 'patient', ?)
      `).run(name.trim(), email.trim(), password_hash, phone || null);

      const userId = userRes.lastInsertRowid;

      const patientRes = db.prepare(`
        INSERT INTO patients (
          user_id, dob, gender, blood_group, address, city, pincode,
          emergency_contact, allergies, medical_history
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        userId,
        dob || null,
        gender || 'Other',
        blood_group || null,
        address || null,
        city || 'Kolhapur',
        pincode || '416003',
        emergency_contact || null,
        allergies || null,
        medical_history || null
      );

      return { userId, patientId: patientRes.lastInsertRowid };
    });

    const { userId, patientId } = insertTransaction();

    const token = jwt.sign(
      { id: userId, email: email.trim(), role: 'patient', name: name.trim() },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const patientProfile = db.prepare('SELECT * FROM patients WHERE id = ?').get(patientId);

    return res.status(201).json({
      message: 'Patient account registered successfully.',
      token,
      user: {
        id: userId,
        name: name.trim(),
        email: email.trim(),
        role: 'patient',
        phone,
        profile: patientProfile
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ message: 'Failed to register patient.', error: err.message });
  }
};

exports.getMe = (req, res) => {
  try {
    const user = req.user;
    let roleData = null;

    if (user.role === 'doctor') {
      roleData = db.prepare(`
        SELECT d.*, dept.name as department_name, dept.code as department_code 
        FROM doctors d 
        JOIN departments dept ON d.department_id = dept.id 
        WHERE d.user_id = ?
      `).get(user.id);
    } else if (user.role === 'patient') {
      roleData = db.prepare('SELECT * FROM patients WHERE user_id = ?').get(user.id);
    }

    return res.json({
      user: {
        ...user,
        profile: roleData
      }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to retrieve profile.', error: err.message });
  }
};
