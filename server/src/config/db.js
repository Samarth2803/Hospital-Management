const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const dbDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
const dbPath = path.join(dbDir, 'dypatil_hospital.db');

let rawDb = null;
let saveTimeout = null;

function scheduleSave() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveToDisk();
  }, 100);
}

function saveToDisk() {
  if (!rawDb) return;
  try {
    const data = rawDb.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  } catch (err) {
    console.error('Error saving database to disk:', err);
  }
}

// Immediate flush on process exit
process.on('exit', () => {
  saveToDisk();
});

const db = {
  isReady: false,

  async init() {
    if (this.isReady && rawDb) return this;
    const SQL = await initSqlJs();
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      rawDb = new SQL.Database(fileBuffer);
    } else {
      rawDb = new SQL.Database();
    }
    this.isReady = true;
    this.createTables();
    return this;
  },

  createTables() {
    this.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('admin', 'doctor', 'patient')),
        phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS departments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        code TEXT UNIQUE NOT NULL,
        description TEXT,
        icon TEXT,
        opd_floor TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS doctors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        department_id INTEGER NOT NULL,
        specialization TEXT NOT NULL,
        qualification TEXT NOT NULL,
        experience_years INTEGER NOT NULL DEFAULT 1,
        consultation_fee REAL NOT NULL DEFAULT 500,
        available_days TEXT NOT NULL DEFAULT 'Mon,Tue,Wed,Thu,Fri,Sat',
        available_time_start TEXT NOT NULL DEFAULT '09:00',
        available_time_end TEXT NOT NULL DEFAULT '17:00',
        room_number TEXT,
        bio TEXT,
        is_active INTEGER DEFAULT 1,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT
      );

      CREATE TABLE IF NOT EXISTS patients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        dob TEXT,
        gender TEXT,
        blood_group TEXT,
        address TEXT,
        city TEXT DEFAULT 'Kolhapur',
        pincode TEXT DEFAULT '416003',
        emergency_contact TEXT,
        allergies TEXT,
        medical_history TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER NOT NULL,
        doctor_id INTEGER NOT NULL,
        department_id INTEGER NOT NULL,
        appointment_date TEXT NOT NULL,
        time_slot TEXT NOT NULL,
        reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'completed', 'cancelled')),
        cancellation_reason TEXT,
        doctor_notes TEXT,
        diagnosis TEXT,
        prescription TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
        FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
        FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
      CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
      CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
    `);
    saveToDisk();
  },

  exec(sql) {
    if (!rawDb) throw new Error('Database not initialized. Call db.init() first.');
    rawDb.run(sql);
    scheduleSave();
  },

  prepare(sql) {
    if (!rawDb) throw new Error('Database not initialized. Call db.init() first.');
    return {
      get(...params) {
        const flat = params.flat();
        const stmt = rawDb.prepare(sql);
        if (flat.length > 0) stmt.bind(flat);
        let row = undefined;
        if (stmt.step()) {
          row = stmt.getAsObject();
        }
        stmt.free();
        return row;
      },
      all(...params) {
        const flat = params.flat();
        const stmt = rawDb.prepare(sql);
        if (flat.length > 0) stmt.bind(flat);
        const rows = [];
        while (stmt.step()) {
          rows.push(stmt.getAsObject());
        }
        stmt.free();
        return rows;
      },
      run(...params) {
        const flat = params.flat();
        rawDb.run(sql, flat);
        const idRes = rawDb.exec('SELECT last_insert_rowid() as id');
        const lastInsertRowid = idRes.length > 0 && idRes[0].values.length > 0 ? idRes[0].values[0][0] : 0;
        scheduleSave();
        return { lastInsertRowid, changes: 1 };
      }
    };
  },

  transaction(fn) {
    return (...args) => {
      if (!rawDb) throw new Error('Database not initialized. Call db.init() first.');
      rawDb.run('BEGIN TRANSACTION;');
      try {
        const res = fn(...args);
        rawDb.run('COMMIT;');
        scheduleSave();
        return res;
      } catch (err) {
        rawDb.run('ROLLBACK;');
        throw err;
      }
    };
  },

  save() {
    saveToDisk();
  }
};

module.exports = db;
