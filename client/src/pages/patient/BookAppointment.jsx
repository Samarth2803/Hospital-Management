import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Stethoscope, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  IndianRupee, 
  ArrowRight,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import api from '../../services/api';

const BookAppointment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDeptId, setSelectedDeptId] = useState(searchParams.get('dept') || '');
  const [selectedDoctorId, setSelectedDoctorId] = useState(searchParams.get('doctor') || '');
  
  const todayStr = new Date().toISOString().split('T')[0];
  const [appointmentDate, setAppointmentDate] = useState(todayStr);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Initial fetch of departments and doctors
  useEffect(() => {
    const initData = async () => {
      try {
        const [deptRes, docRes] = await Promise.all([
          api.get('/departments'),
          api.get('/appointments/doctors')
        ]);
        setDepartments(deptRes.data.departments || []);
        setDoctors(docRes.data.doctors || []);

        // If department preselected in query, or default to first
        if (!selectedDeptId && deptRes.data.departments?.length > 0) {
          setSelectedDeptId(String(deptRes.data.departments[0].id));
        }
      } catch (err) {
        setError('Failed to fetch hospital departments and doctors.');
      }
    };
    initData();
  }, []);

  // Filter doctors by selected department
  const filteredDoctors = doctors.filter(
    (doc) => !selectedDeptId || doc.department_id === parseInt(selectedDeptId)
  );

  // When selectedDeptId changes, reset doctor if not in department
  useEffect(() => {
    if (filteredDoctors.length > 0) {
      const stillValid = filteredDoctors.some(d => String(d.doctor_id) === String(selectedDoctorId));
      if (!stillValid) {
        setSelectedDoctorId(String(filteredDoctors[0].doctor_id));
      }
    } else {
      setSelectedDoctorId('');
    }
  }, [selectedDeptId, doctors]);

  // Fetch slots whenever selected doctor or date changes
  useEffect(() => {
    const fetchSlots = async () => {
      if (!selectedDoctorId || !appointmentDate) return;
      setLoadingSlots(true);
      setSelectedSlot('');
      try {
        const res = await api.get('/appointments/slots', {
          params: { doctor_id: selectedDoctorId, date: appointmentDate }
        });
        setSlots(res.data.slots || []);
      } catch (err) {
        console.error('Failed to fetch slots:', err);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlots();
  }, [selectedDoctorId, appointmentDate]);

  const activeDoctor = doctors.find(d => String(d.doctor_id) === String(selectedDoctorId));

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedDoctorId) {
      setError('Please select a specialist doctor.');
      return;
    }
    if (!selectedSlot) {
      setError('Please select an available OPD time slot.');
      return;
    }
    if (!reason.trim()) {
      setError('Please provide the chief medical complaint or reason for visit.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/appointments', {
        doctor_id: parseInt(selectedDoctorId),
        appointment_date: appointmentDate,
        time_slot: selectedSlot,
        reason: reason.trim()
      });

      setSuccess('Appointment confirmed successfully! Redirecting to your appointments...');
      setTimeout(() => {
        navigate('/patient/appointments');
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Title */}
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-extrabold uppercase tracking-wider text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
          D. Y. Patil Hospital Kolhapur
        </span>
        <h1 className="text-3xl font-black text-slate-900 mt-2">
          Book OPD Consultation Visit
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Select department, choose your preferred consultant specialist, and secure a convenient 30-minute OPD time slot.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleBookingSubmit} className="space-y-6 text-xs">
        
        {/* Step 1: Department Selection */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <label className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-teal-600" />
            1. Select Clinical Department
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {departments.map((d) => {
              const isSelected = String(d.id) === String(selectedDeptId);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDeptId(String(d.id))}
                  className={`p-3 rounded-xl text-left border transition-all ${
                    isSelected
                      ? 'bg-teal-50/80 border-teal-600 text-teal-950 font-bold shadow-sm'
                      : 'bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-xs truncate">{d.name}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{d.opd_floor}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Doctor Selection */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <label className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-teal-600" />
            2. Choose Attending Specialist
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredDoctors.map((doc) => {
              const isSelected = String(doc.doctor_id) === String(selectedDoctorId);
              return (
                <div
                  key={doc.doctor_id}
                  onClick={() => setSelectedDoctorId(String(doc.doctor_id))}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-teal-50/80 border-teal-600 ring-2 ring-teal-500/20 shadow-sm'
                      : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{doc.name}</h4>
                      <p className="text-xs text-teal-700 font-semibold">{doc.specialization}</p>
                      <p className="text-[11px] text-slate-500">{doc.qualification}</p>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-xs">
                      ₹{doc.consultation_fee}
                    </span>
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Chamber: <strong>{doc.room_number || 'OPD'}</strong></span>
                    <span>OPD: <strong>{doc.available_time_start} - {doc.available_time_end}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 3: Date & Slot Selector */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-600" />
              3. Date & OPD Slot Selection
            </label>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Appointment Date:</span>
              <input
                type="date"
                required
                min={todayStr}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <span className="text-slate-500 block mb-2 font-medium">
              Available 30-Minute OPD Slots for {activeDoctor?.name || 'Selected Doctor'}:
            </span>

            {loadingSlots ? (
              <div className="p-6 text-center text-slate-400">Loading live availability...</div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {slots.map((s, idx) => {
                  const isSelected = selectedSlot === s.slot;
                  if (!s.isAvailable) {
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled
                        className="py-2.5 px-2 bg-slate-100 border border-slate-200 text-slate-400 rounded-xl cursor-not-allowed text-center text-xs"
                      >
                        <span className="block line-through">{s.slot}</span>
                        <span className="text-[10px] text-rose-400 uppercase font-bold">Booked</span>
                      </button>
                    );
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedSlot(s.slot)}
                      className={`py-2.5 px-2 rounded-xl text-center text-xs font-bold border transition-all ${
                        isSelected
                          ? 'bg-teal-600 text-white border-teal-600 shadow-md shadow-teal-600/30'
                          : 'bg-white border-slate-300 text-slate-800 hover:border-teal-500 hover:bg-teal-50/50'
                      }`}
                    >
                      <span>{s.slot}</span>
                      <span className={`block text-[10px] ${isSelected ? 'text-teal-200' : 'text-emerald-600'} font-semibold`}>
                        Available
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Step 4: Reason for Visit */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <label className="font-extrabold text-sm text-slate-900 block">
            4. Chief Symptoms / Purpose of Consultation <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows="3"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe your current symptoms, duration of illness, or previous medications (e.g. Experiencing knee joint stiffness in mornings for 2 weeks)..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 text-slate-900 text-xs leading-relaxed"
          ></textarea>
        </div>

        {/* Booking Summary Box */}
        {activeDoctor && selectedSlot && (
          <div className="bg-gradient-to-r from-teal-50 to-emerald-50 p-5 rounded-2xl border border-teal-200 space-y-3">
            <h4 className="font-extrabold text-sm text-teal-950 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-teal-600" />
              Appointment Summary & Hospital Details
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Hospital Campus:</span>
                <strong className="text-slate-900">D. Y. Patil Kadamwadi</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Consultant:</span>
                <strong className="text-slate-900">{activeDoctor.name}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Scheduled Time:</span>
                <strong className="text-teal-700">{appointmentDate} at {selectedSlot}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Consultation Fee:</span>
                <strong className="text-slate-900 text-sm">₹{activeDoctor.consultation_fee}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 bg-teal-600 hover:bg-teal-700 text-white font-black text-sm rounded-2xl shadow-lg shadow-teal-600/30 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            <span>{submitting ? 'Confirming Appointment...' : 'Confirm OPD Booking Now'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

    </div>
  );
};

export default BookAppointment;
