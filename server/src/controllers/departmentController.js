const db = require('../config/db');

exports.getDepartments = (req, res) => {
  try {
    const departments = db.prepare(`
      SELECT 
        dept.*, 
        COUNT(d.id) as doctor_count
      FROM departments dept
      LEFT JOIN doctors d ON dept.id = d.department_id AND d.is_active = 1
      GROUP BY dept.id
      ORDER BY dept.id ASC
    `).all();

    return res.json({ departments });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch departments.', error: err.message });
  }
};

exports.getDepartmentDoctors = (req, res) => {
  try {
    const { id } = req.params;
    const doctors = db.prepare(`
      SELECT 
        d.*, u.name, u.email, u.phone,
        dept.name as department_name, dept.code as department_code, dept.opd_floor
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      JOIN departments dept ON d.department_id = dept.id
      WHERE d.department_id = ? AND d.is_active = 1
      ORDER BY d.experience_years DESC
    `).all(id);

    return res.json({ doctors });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch department doctors.', error: err.message });
  }
};
