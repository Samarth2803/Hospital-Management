const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function runSeed() {
  await db.init();
  console.log('Seeding D. Y. Patil Hospital & Research Centre (Kolhapur) Database...');

  // Reset existing data safely
  db.exec(`
    DELETE FROM appointments;
    DELETE FROM patients;
    DELETE FROM doctors;
    DELETE FROM departments;
    DELETE FROM users;
    DELETE FROM sqlite_sequence WHERE name IN ('appointments', 'patients', 'doctors', 'departments', 'users');
  `);

  const saltRounds = 10;
  const adminPassword = bcrypt.hashSync('admin123', saltRounds);
  const doctorPassword = bcrypt.hashSync('doctor123', saltRounds);
  const patientPassword = bcrypt.hashSync('patient123', saltRounds);

  // 1. Create Admin
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, phone)
    VALUES (?, ?, ?, ?, ?)
  `);

  const adminUserId = insertUser.run(
    'Medical Superintendent (Admin)',
    'admin@hospital.com',
    adminPassword,
    'admin',
    '+91 231 2601234'
  ).lastInsertRowid;

  // 2. Departments at D. Y. Patil Hospital Kolhapur
  const insertDept = db.prepare(`
    INSERT INTO departments (name, code, description, icon, opd_floor)
    VALUES (?, ?, ?, ?, ?)
  `);

  const depts = [
    {
      name: 'Cardiology (हृदयरोग विभाग)',
      code: 'CARDIO',
      description: 'Comprehensive cardiac care, angiography, 2D echo, and advanced coronary interventions.',
      icon: 'HeartPulse',
      opd_floor: 'Ground Floor, Super Specialty Block'
    },
    {
      name: 'Orthopedics & Joint Replacement (अस्थिरोग विभाग)',
      code: 'ORTHO',
      description: 'Total knee and hip replacement, trauma surgery, arthroscopy, and sports medicine.',
      icon: 'Bone',
      opd_floor: '1st Floor, OPD Block A'
    },
    {
      name: 'Neurology & Neurosurgery (मेंदू व मज्जारोग विभाग)',
      code: 'NEURO',
      description: 'Advanced neuro-critical care, stroke management, spine surgeries, and epilepsy clinic.',
      icon: 'Brain',
      opd_floor: '2nd Floor, Superspecialty Wing'
    },
    {
      name: 'Pediatrics & Neonatology (बालरोग विभाग)',
      code: 'PEDIA',
      description: 'Comprehensive child healthcare, Level III NICU, pediatric emergency and vaccinations.',
      icon: 'Baby',
      opd_floor: '3rd Floor, Mother & Child Wing'
    },
    {
      name: 'Obstetrics & Gynecology (स्त्रीरोग व प्रसूती विभाग)',
      code: 'OBGYN',
      description: 'High-risk maternity, painless delivery, laparoscopic gynecological surgeries, and infertility clinic.',
      icon: 'Activity',
      opd_floor: '3rd Floor, Wing B'
    },
    {
      name: 'General Medicine & Critical Care (सामान्य औषधोपचार विभाग)',
      code: 'GENMED',
      description: 'Diagnosis and management of diabetes, hypertension, infectious diseases, and multi-organ care.',
      icon: 'Stethoscope',
      opd_floor: '1st Floor, OPD Block B'
    },
    {
      name: 'Dermatology & Cosmetology (त्वचारोग विभाग)',
      code: 'DERMA',
      description: 'Treatment of chronic skin disorders, allergy testing, laser therapies, and aesthetic treatments.',
      icon: 'Sparkles',
      opd_floor: '2nd Floor, OPD Block C'
    }
  ];

  const deptMap = {};
  for (const dept of depts) {
    const res = insertDept.run(dept.name, dept.code, dept.description, dept.icon, dept.opd_floor);
    deptMap[dept.code] = res.lastInsertRowid;
  }

  // 3. Doctors at D. Y. Patil Hospital Kolhapur
  const doctorsList = [
    {
      name: 'Dr. Ravindra V. Patil',
      email: 'dr.patil@hospital.com',
      phone: '+91 98220 11223',
      deptCode: 'CARDIO',
      specialization: 'Interventional Cardiologist',
      qualification: 'MBBS, MD (Gen Med), DM (Cardiology)',
      experience_years: 18,
      consultation_fee: 800,
      available_days: 'Mon,Tue,Wed,Thu,Fri,Sat',
      available_time_start: '09:00',
      available_time_end: '14:00',
      room_number: 'OPD-102',
      bio: 'Senior Professor and Head of Cardiology at D. Y. Patil Hospital. Specializes in radial angiography, angioplasty, pacemaker implantations, and preventive cardiology with over 6,000 successful procedures.'
    },
    {
      name: 'Dr. Suresh A. Kulkarni',
      email: 'dr.kulkarni@hospital.com',
      phone: '+91 98221 44556',
      deptCode: 'ORTHO',
      specialization: 'Joint Replacement & Arthroscopy Surgeon',
      qualification: 'MBBS, MS (Orthopedics), MCh (Ortho - UK)',
      experience_years: 16,
      consultation_fee: 750,
      available_days: 'Mon,Wed,Thu,Fri,Sat',
      available_time_start: '10:00',
      available_time_end: '16:00',
      room_number: 'OPD-114',
      bio: 'Renowned orthopedic surgeon in Western Maharashtra. Pioneer in robotic-assisted knee and hip arthroplasty and complex poly-trauma management.'
    },
    {
      name: 'Dr. Sunita M. Deshmukh',
      email: 'dr.deshmukh@hospital.com',
      phone: '+91 98222 77889',
      deptCode: 'PEDIA',
      specialization: 'Senior Pediatrician & Neonatologist',
      qualification: 'MBBS, MD (Pediatrics), DCH (Mumbai)',
      experience_years: 14,
      consultation_fee: 600,
      available_days: 'Mon,Tue,Wed,Thu,Fri,Sat',
      available_time_start: '09:30',
      available_time_end: '15:30',
      room_number: 'OPD-305',
      bio: 'Dedicated child health expert heading the neonatal intensive care unit. Passionate about developmental pediatrics, child nutrition, and pediatric pulmonology.'
    },
    {
      name: 'Dr. Mahesh S. Jadhav',
      email: 'dr.jadhav@hospital.com',
      phone: '+91 98223 99001',
      deptCode: 'NEURO',
      specialization: 'Senior Neurologist & Stroke Specialist',
      qualification: 'MBBS, MD (Medicine), DM (Neurology - KEM Mumbai)',
      experience_years: 12,
      consultation_fee: 900,
      available_days: 'Mon,Tue,Thu,Fri',
      available_time_start: '11:00',
      available_time_end: '17:00',
      room_number: 'OPD-208',
      bio: 'Expert in hyperacute ischemic stroke thrombolysis, refractory epilepsy management, Parkinsonism, neuromuscular disorders, and migraine clinics.'
    },
    {
      name: 'Dr. Pooja R. Shinde',
      email: 'dr.shinde@hospital.com',
      phone: '+91 98224 33221',
      deptCode: 'OBGYN',
      specialization: 'Gynecologist, Obstetrician & Laparoscopic Surgeon',
      qualification: 'MBBS, MS (Obstetrics & Gynecology), FMAS',
      experience_years: 11,
      consultation_fee: 700,
      available_days: 'Mon,Tue,Wed,Thu,Fri,Sat',
      available_time_start: '10:00',
      available_time_end: '15:00',
      room_number: 'OPD-312',
      bio: 'Specialist in high-risk obstetrics, painless natural labor, minimally invasive gynecological surgeries, adolescent health, and menopausal care.'
    },
    {
      name: 'Dr. Anand B. Joshi',
      email: 'dr.joshi@hospital.com',
      phone: '+91 98225 66778',
      deptCode: 'GENMED',
      specialization: 'Senior Consultant Physician & Diabetologist',
      qualification: 'MBBS, MD (General Medicine), FICP',
      experience_years: 20,
      consultation_fee: 500,
      available_days: 'Mon,Tue,Wed,Thu,Fri,Sat',
      available_time_start: '09:00',
      available_time_end: '13:00',
      room_number: 'OPD-108',
      bio: 'Over two decades of clinical experience in Kolhapur managing complex lifestyle disorders, diabetes reversal programs, geriatric illnesses, and post-viral recovery.'
    },
    {
      name: 'Dr. Priyanka S. Chougule',
      email: 'dr.chougule@hospital.com',
      phone: '+91 98226 88990',
      deptCode: 'DERMA',
      specialization: 'Consultant Dermatologist & Dermatosurgeon',
      qualification: 'MBBS, MD (Dermatology, Venereology & Leprosy)',
      experience_years: 9,
      consultation_fee: 550,
      available_days: 'Mon,Tue,Wed,Fri,Sat',
      available_time_start: '11:00',
      available_time_end: '16:00',
      room_number: 'OPD-215',
      bio: 'Specialized in clinical trichology, psoriasis management, vitiligo graft surgeries, chemical peels, and advanced laser dermatological care.'
    }
  ];

  const insertDoctor = db.prepare(`
    INSERT INTO doctors (
      user_id, department_id, specialization, qualification, experience_years,
      consultation_fee, available_days, available_time_start, available_time_end,
      room_number, bio, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const doctorMap = {};
  for (const doc of doctorsList) {
    const docUserId = insertUser.run(doc.name, doc.email, doctorPassword, 'doctor', doc.phone).lastInsertRowid;
    const docRes = insertDoctor.run(
      docUserId,
      deptMap[doc.deptCode],
      doc.specialization,
      doc.qualification,
      doc.experience_years,
      doc.consultation_fee,
      doc.available_days,
      doc.available_time_start,
      doc.available_time_end,
      doc.room_number,
      doc.bio
    );
    doctorMap[doc.email] = {
      doctorId: docRes.lastInsertRowid,
      userId: docUserId,
      deptId: deptMap[doc.deptCode],
      name: doc.name
    };
  }

  // 4. Patients from Kolhapur Localities
  const patientsList = [
    {
      name: 'Sachin Ramesh Kadam',
      email: 'patient@hospital.com',
      phone: '+91 94238 55441',
      dob: '1988-06-15',
      gender: 'Male',
      blood_group: 'B+',
      address: 'Flat 302, Royal Residency, 5th Lane, Rajarampuri',
      city: 'Kolhapur',
      pincode: '416008',
      emergency_contact: 'Sunita Kadam (Wife) - 94238 55442',
      allergies: 'Penicillin allergy',
      medical_history: 'Mild hypertension diagnosed in 2022. Non-smoker.'
    },
    {
      name: 'Snehal Ajay Patil',
      email: 'snehal.patil@gmail.com',
      phone: '+91 94238 77662',
      dob: '1995-11-22',
      gender: 'Female',
      blood_group: 'O+',
      address: 'Bungalow 12, Gulmohar Enclave, Tarabai Park',
      city: 'Kolhapur',
      pincode: '416003',
      emergency_contact: 'Ajay Patil (Husband) - 94238 77660',
      allergies: 'Dust and pollen sensitivity',
      medical_history: 'Prenatal care, first trimester.'
    },
    {
      name: 'Amit Baburao Mane',
      email: 'amit.mane@gmail.com',
      phone: '+91 94239 11223',
      dob: '1976-03-10',
      gender: 'Male',
      blood_group: 'A+',
      address: '42, Shahu Cloth Market, 2nd Lane, Shahupuri',
      city: 'Kolhapur',
      pincode: '416001',
      emergency_contact: 'Baburao Mane (Father) - 94239 11220',
      allergies: 'None reported',
      medical_history: 'Type 2 Diabetes Mellitus since 2018 on oral hypoglycemics.'
    },
    {
      name: 'Tanvi Vijay Powar',
      email: 'tanvi.powar@gmail.com',
      phone: '+91 94239 88776',
      dob: '2001-08-19',
      gender: 'Female',
      blood_group: 'AB+',
      address: 'Near Panchaganga Ghat, Kasba Bawada',
      city: 'Kolhapur',
      pincode: '416006',
      emergency_contact: 'Vijay Powar (Father) - 94239 88770',
      allergies: 'Sulfa drugs',
      medical_history: 'Frequent migraine episodes and cervical spasm.'
    },
    {
      name: 'Dilip Ganpat Chavan',
      email: 'dilip.chavan@gmail.com',
      phone: '+91 94230 44332',
      dob: '1962-12-04',
      gender: 'Male',
      blood_group: 'O-',
      address: 'Plot 18, Lakeview Colony, Near Rankala Chaupati',
      city: 'Kolhapur',
      pincode: '416012',
      emergency_contact: 'Mahesh Chavan (Son) - 94230 44330',
      allergies: 'Aspirin sensitive',
      medical_history: 'Bilateral knee osteoarthritis Grade III. Hypertension.'
    },
    {
      name: 'Pratibha Suresh Kamble',
      email: 'pratibha.kamble@gmail.com',
      phone: '+91 94231 66554',
      dob: '1990-04-28',
      gender: 'Female',
      blood_group: 'B-',
      address: '14B, Officers Colony, Nagala Park',
      city: 'Kolhapur',
      pincode: '416003',
      emergency_contact: 'Suresh Kamble (Husband) - 94231 66550',
      allergies: 'None',
      medical_history: 'Chronic eczema flare-ups during winter.'
    },
    {
      name: 'Master Aarav Sachin Kadam',
      email: 'aarav.kadam@gmail.com',
      phone: '+91 94238 55441',
      dob: '2021-02-14',
      gender: 'Male',
      blood_group: 'B+',
      address: 'Flat 302, Royal Residency, 5th Lane, Rajarampuri',
      city: 'Kolhapur',
      pincode: '416008',
      emergency_contact: 'Sachin Kadam (Father) - 94238 55441',
      allergies: 'None',
      medical_history: 'Routine pediatric immunization completed up to age 3.'
    }
  ];

  const insertPatient = db.prepare(`
    INSERT INTO patients (
      user_id, dob, gender, blood_group, address, city, pincode,
      emergency_contact, allergies, medical_history
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const patientMap = {};
  for (const pat of patientsList) {
    const patUserId = insertUser.run(pat.name, pat.email, patientPassword, 'patient', pat.phone).lastInsertRowid;
    const patRes = insertPatient.run(
      patUserId,
      pat.dob,
      pat.gender,
      pat.blood_group,
      pat.address,
      pat.city,
      pat.pincode,
      pat.emergency_contact,
      pat.allergies,
      pat.medical_history
    );
    patientMap[pat.email] = {
      patientId: patRes.lastInsertRowid,
      userId: patUserId,
      name: pat.name
    };
  }

  // 5. Realistic Appointments (Past, Today, and Upcoming)
  const insertAppt = db.prepare(`
    INSERT INTO appointments (
      patient_id, doctor_id, department_id, appointment_date, time_slot,
      reason, status, cancellation_reason, doctor_notes, diagnosis, prescription, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  const pastDate1 = new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0];
  const pastDate2 = new Date(Date.now() - 10 * 86400000).toISOString().split('T')[0];

  const appointmentsList = [
    // Completed Cardiology Visit with clinical notes and prescription
    {
      patientEmail: 'patient@hospital.com',
      doctorEmail: 'dr.patil@hospital.com',
      date: pastDate2,
      time: '10:30 AM',
      reason: 'Chest tightness after brisk walking and elevated BP readings at home',
      status: 'completed',
      doctor_notes: 'BP: 146/92 mmHg. Pulse: 78 bpm. ECG normal sinus rhythm with mild left ventricular strain. 2D Echo advised next visit.',
      diagnosis: 'Stage 1 Essential Hypertension with exertional angina pectoris (Class I)',
      prescription: JSON.stringify([
        { medicine: 'Tab. Telmisartan 40mg', dosage: '1 tablet once daily in the morning', duration: '30 days', timing: 'After Breakfast' },
        { medicine: 'Tab. Sorbitrate 5mg', dosage: '1 tablet sublingually SOS in case of acute chest discomfort', duration: 'As needed', timing: 'Sublingual' },
        { medicine: 'Tab. Aspirin (Ecosprin) 75mg', dosage: '1 tablet once daily after dinner', duration: '30 days', timing: 'After Dinner' }
      ]),
      created_at: new Date(Date.now() - 12 * 86400000).toISOString()
    },
    // Completed General Medicine Visit for Amit Mane
    {
      patientEmail: 'amit.mane@gmail.com',
      doctorEmail: 'dr.joshi@hospital.com',
      date: pastDate1,
      time: '11:00 AM',
      reason: 'Routine quarterly diabetic checkup, fasting sugar fluctuating around 160 mg/dL',
      status: 'completed',
      doctor_notes: 'Weight: 76 kg. Fasting blood glucose: 158 mg/dL. HbA1c: 7.4%. Feet examination shows intact peripheral sensation.',
      diagnosis: 'Uncontrolled Type 2 Diabetes Mellitus with mild hypertriglyceridemia',
      prescription: JSON.stringify([
        { medicine: 'Tab. Metformin 1000mg ER', dosage: '1 tablet twice daily', duration: '60 days', timing: 'With Meals' },
        { medicine: 'Tab. Glimepiride 1mg', dosage: '1 tablet in the morning before breakfast', duration: '60 days', timing: 'Before Breakfast' },
        { medicine: 'Tab. Atorvastatin 10mg', dosage: '1 tablet at bedtime', duration: '60 days', timing: 'At Bedtime' }
      ]),
      created_at: new Date(Date.now() - 5 * 86400000).toISOString()
    },
    // Today's Appointment - Confirmed for Dr. Suresh Kulkarni (Orthopedics)
    {
      patientEmail: 'dilip.chavan@gmail.com',
      doctorEmail: 'dr.kulkarni@hospital.com',
      date: today,
      time: '10:30 AM',
      reason: 'Severe right knee joint pain while climbing stairs, stiffness in morning',
      status: 'confirmed',
      doctor_notes: null,
      diagnosis: null,
      prescription: null,
      created_at: new Date(Date.now() - 2 * 86400000).toISOString()
    },
    // Today's Appointment - Pending for Sachin Kadam (Dr. Joshi)
    {
      patientEmail: 'patient@hospital.com',
      doctorEmail: 'dr.joshi@hospital.com',
      date: today,
      time: '11:30 AM',
      reason: 'Persistent dry cough and mild fever for 3 days',
      status: 'pending',
      doctor_notes: null,
      diagnosis: null,
      prescription: null,
      created_at: new Date(Date.now() - 1 * 86400000).toISOString()
    },
    // Upcoming Appointment - Confirmed for Dr. Sunita Deshmukh (Pediatrics)
    {
      patientEmail: 'aarav.kadam@gmail.com',
      doctorEmail: 'dr.deshmukh@hospital.com',
      date: tomorrow,
      time: '10:00 AM',
      reason: 'Child seasonal viral flu follow-up & MMR Booster vaccination',
      status: 'confirmed',
      doctor_notes: null,
      diagnosis: null,
      prescription: null,
      created_at: new Date().toISOString()
    },
    // Upcoming Appointment - Confirmed for Dr. Pooja Shinde (OBGYN)
    {
      patientEmail: 'snehal.patil@gmail.com',
      doctorEmail: 'dr.shinde@hospital.com',
      date: tomorrow,
      time: '11:30 AM',
      reason: 'First trimester NT scan review & routine prenatal guidance',
      status: 'confirmed',
      doctor_notes: null,
      diagnosis: null,
      prescription: null,
      created_at: new Date().toISOString()
    },
    // Future Appointment - Dr. Mahesh Jadhav (Neurology)
    {
      patientEmail: 'tanvi.powar@gmail.com',
      doctorEmail: 'dr.jadhav@hospital.com',
      date: nextWeek,
      time: '12:00 PM',
      reason: 'Hemicranial throbbing headache with photophobia lasting 24 hours',
      status: 'confirmed',
      doctor_notes: null,
      diagnosis: null,
      prescription: null,
      created_at: new Date().toISOString()
    },
    // Completed Dermatology Visit
    {
      patientEmail: 'pratibha.kamble@gmail.com',
      doctorEmail: 'dr.chougule@hospital.com',
      date: pastDate2,
      time: '02:00 PM',
      reason: 'Severe itching and dry erythematous patches on bilateral forearms',
      status: 'completed',
      doctor_notes: 'Well-demarcated eczematous lesions over flexural aspect. Secondary bacterial infection absent.',
      diagnosis: 'Nummular Eczema (Subacute stage)',
      prescription: JSON.stringify([
        { medicine: 'Mometasone Furoate 0.1% Cream', dosage: 'Apply thin film over affected areas twice daily', duration: '14 days', timing: 'External Use' },
        { medicine: 'Tab. Levocetirizine 5mg', dosage: '1 tablet at night for itching', duration: '10 days', timing: 'Night after food' },
        { medicine: 'Liquid Paraffin & White Soft Paraffin Moisturizing Lotion', dosage: 'Liberally apply 3-4 times daily immediately after bathing', duration: 'Ongoing', timing: 'External' }
      ]),
      created_at: new Date(Date.now() - 14 * 86400000).toISOString()
    },
    // Cancelled Appointment record
    {
      patientEmail: 'amit.mane@gmail.com',
      doctorEmail: 'dr.patil@hospital.com',
      date: pastDate1,
      time: '09:30 AM',
      reason: 'ECG review for chest palpitations',
      status: 'cancelled',
      cancellation_reason: 'Patient had urgent outstation travel to Sangli; rescheduled with General Medicine.',
      doctor_notes: null,
      diagnosis: null,
      prescription: null,
      created_at: new Date(Date.now() - 7 * 86400000).toISOString()
    }
  ];

  for (const appt of appointmentsList) {
    const pat = patientMap[appt.patientEmail];
    const doc = doctorMap[appt.doctorEmail];
    if (pat && doc) {
      insertAppt.run(
        pat.patientId,
        doc.doctorId,
        doc.deptId,
        appt.date,
        appt.time,
        appt.reason,
        appt.status,
        appt.cancellation_reason || null,
        appt.doctor_notes || null,
        appt.diagnosis || null,
        appt.prescription || null,
        appt.created_at
      );
    }
  }

  console.log('Seeding completed successfully!');
  console.log('----------------------------------------------------');
  console.log('D. Y. PATIL HOSPITAL KOLHAPUR - DEMO CREDENTIALS:');
  console.log('Admin:   admin@hospital.com    / admin123');
  console.log('Doctor:  dr.patil@hospital.com  / doctor123 (Cardiology)');
  console.log('Doctor:  dr.kulkarni@hospital.com / doctor123 (Orthopedics)');
  console.log('Doctor:  dr.joshi@hospital.com  / doctor123 (General Medicine)');
  console.log('Patient: patient@hospital.com   / patient123 (Sachin Kadam)');
  console.log('----------------------------------------------------');
}

if (require.main === module) {
  runSeed().then(() => {
    db.save();
    process.exit(0);
  }).catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

module.exports = runSeed;
