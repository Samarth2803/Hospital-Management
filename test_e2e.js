const http = require('http');

const BASE_URL = 'http://localhost:5000/api';

async function req(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(url, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

async function runTests() {
  console.log('--- Starting Comprehensive API & Workflow Verification ---');

  // 1. Health check
  console.log('\n[1] Testing Health Endpoint...');
  const health = await req('/health');
  if (health.status !== 200 || !health.data.hospital.includes('D. Y. Patil')) {
    throw new Error(`Health check failed: ${JSON.stringify(health)}`);
  }
  console.log('✅ Health check OK:', health.data.hospital);

  // 2. Admin Login
  console.log('\n[2] Testing Admin Login...');
  const adminLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'admin@hospital.com', password: 'admin123' }
  });
  if (adminLogin.status !== 200 || adminLogin.data.user.role !== 'admin') {
    throw new Error(`Admin login failed: ${JSON.stringify(adminLogin)}`);
  }
  const adminToken = adminLogin.data.token;
  console.log('✅ Admin Login OK. User:', adminLogin.data.user.name);

  // 3. Admin Dashboard Stats
  console.log('\n[3] Testing Admin Dashboard Stats...');
  const stats = await req('/admin/stats', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  if (stats.status !== 200 || !stats.data.stats) {
    throw new Error(`Admin stats failed: ${JSON.stringify(stats)}`);
  }
  console.log('✅ Admin Stats OK:', {
    totalDoctors: stats.data.stats.totalDoctors,
    totalPatients: stats.data.stats.totalPatients,
    totalAppointments: stats.data.stats.totalAppointments,
    totalRevenue: stats.data.stats.totalRevenue
  });

  // 4. Doctor Login
  console.log('\n[4] Testing Doctor Login (Cardiology - Dr. Ravindra Patil)...');
  const docLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'dr.patil@hospital.com', password: 'doctor123' }
  });
  if (docLogin.status !== 200 || docLogin.data.user.role !== 'doctor') {
    throw new Error(`Doctor login failed: ${JSON.stringify(docLogin)}`);
  }
  const docToken = docLogin.data.token;
  const doctorProfile = docLogin.data.user.profile;
  console.log('✅ Doctor Login OK:', docLogin.data.user.name, `(${doctorProfile.specialization})`);

  // 5. Patient Login
  console.log('\n[5] Testing Patient Login (Sachin Kadam)...');
  const patLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'patient@hospital.com', password: 'patient123' }
  });
  if (patLogin.status !== 200 || patLogin.data.user.role !== 'patient') {
    throw new Error(`Patient login failed: ${JSON.stringify(patLogin)}`);
  }
  const patToken = patLogin.data.token;
  console.log('✅ Patient Login OK:', patLogin.data.user.name, `(Blood Group: ${patLogin.data.user.profile.blood_group})`);

  // 6. Check Available Slots for Dr. Suresh Kulkarni (Orthopedics)
  console.log('\n[6] Testing Slot Availability & Conflict Prevention...');
  const testDate = '2026-09-15';
  const slotsRes = await req(`/appointments/slots?doctor_id=2&date=${testDate}`);
  if (slotsRes.status !== 200 || !slotsRes.data.slots) {
    throw new Error(`Slots check failed: ${JSON.stringify(slotsRes)}`);
  }
  console.log('✅ Slots loaded. Total slots:', slotsRes.data.slots.length);

  // 7. Patient Books an Appointment
  console.log('\n[7] Testing Patient Booking New Appointment...');
  const bookRes = await req('/appointments', {
    method: 'POST',
    headers: { Authorization: `Bearer ${patToken}` },
    body: {
      doctor_id: 2,
      appointment_date: testDate,
      time_slot: '02:00 PM',
      reason: 'Acute knee stiffness while climbing steps in Rajarampuri building'
    }
  });
  if (bookRes.status !== 201 || !bookRes.data.appointment) {
    throw new Error(`Booking failed: ${JSON.stringify(bookRes)}`);
  }
  const newApptId = bookRes.data.appointment.id;
  console.log('✅ Booking Confirmed! Appointment ID:', newApptId, 'Status:', bookRes.data.appointment.status);

  // 8. Test Conflict Check (Same Doctor, Date, and Time Slot should return HTTP 409)
  console.log('\n[8] Testing Slot Conflict Protection (Attempting double-booking)...');
  const conflictRes = await req('/appointments', {
    method: 'POST',
    headers: { Authorization: `Bearer ${patToken}` },
    body: {
      doctor_id: 2,
      appointment_date: testDate,
      time_slot: '02:00 PM',
      reason: 'Trying to book duplicate slot'
    }
  });
  if (conflictRes.status === 409) {
    console.log('✅ Conflict Prevention OK: Received HTTP 409 as expected:', conflictRes.data.message);
  } else {
    throw new Error(`Expected 409 conflict, received: ${conflictRes.status}`);
  }

  // 9. Doctor Login as Dr. Suresh Kulkarni to Diagnose & Prescribe
  console.log('\n[9] Doctor Consulting & Issuing Prescription for Appointment #' + newApptId + '...');
  const orthoDocLogin = await req('/auth/login', {
    method: 'POST',
    body: { email: 'dr.kulkarni@hospital.com', password: 'doctor123' }
  });
  const orthoToken = orthoDocLogin.data.token;

  const consultRes = await req(`/doctor/appointments/${newApptId}/consultation`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${orthoToken}` },
    body: {
      diagnosis: 'Early Stage Medial Compartment Osteoarthritis Right Knee',
      doctor_notes: 'Mild effusion, range of motion 0-110 deg. Advised quadriceps strengthening and hot fomentation.',
      prescription: [
        { medicine: 'Tab. Paracetamol 650mg', dosage: '1 tab SOS for severe joint ache', timing: 'After Meals', duration: '5 days' },
        { medicine: 'Tab. Glucosamine + Chondroitin', dosage: '1 tablet once daily after breakfast', timing: 'After Breakfast', duration: '30 days' },
        { medicine: 'Diclofenac Sodium 1.16% Topical Gel', dosage: 'Apply over knee twice daily without massage', timing: 'External', duration: '14 days' }
      ]
    }
  });
  if (consultRes.status !== 200) {
    throw new Error(`Consultation record failed: ${JSON.stringify(consultRes)}`);
  }
  console.log('✅ Doctor Consultation Saved & Prescription Issued!');

  // 10. Patient Verifies Updated Prescription
  console.log('\n[10] Patient Verifying Completed Visit & Prescription...');
  const apptDetail = await req(`/appointments/${newApptId}`, {
    headers: { Authorization: `Bearer ${patToken}` }
  });
  if (apptDetail.status !== 200 || apptDetail.data.appointment.status !== 'completed') {
    throw new Error(`Verification failed: ${JSON.stringify(apptDetail)}`);
  }
  console.log('✅ Prescription Verified by Patient. Diagnosis:', apptDetail.data.appointment.diagnosis);

  // 11. Test Appointment Cancellation Workflow
  console.log('\n[11] Testing Appointment Cancellation Workflow...');
  const cancelTestDate = '2026-09-20';
  const apptToCancel = await req('/appointments', {
    method: 'POST',
    headers: { Authorization: `Bearer ${patToken}` },
    body: {
      doctor_id: 1,
      appointment_date: cancelTestDate,
      time_slot: '11:00 AM',
      reason: 'Routine ECG check'
    }
  });
  const cancelId = apptToCancel.data.appointment.id;

  const cancelAction = await req(`/appointments/${cancelId}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${patToken}` },
    body: { reason: 'Patient out of town on visit day' }
  });
  if (cancelAction.status !== 200) {
    throw new Error(`Cancellation failed: ${JSON.stringify(cancelAction)}`);
  }
  console.log('✅ Appointment #' + cancelId + ' successfully cancelled!');

  console.log('\n🎉 ALL 11 END-TO-END VERIFICATION CHECKS PASSED WITH ZERO ERRORS!');
}

runTests().catch((err) => {
  console.error('\n❌ Verification Failed:', err);
  process.exit(1);
});
