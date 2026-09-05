import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Calendar, 
  Plus, 
  Clock, 
  FileText, 
  HeartPulse, 
  AlertCircle, 
  CheckCircle2, 
  MapPin, 
  PhoneCall,
  User,
  Building2,
  ArrowRight
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import PrescriptionModal from '../../components/PrescriptionModal';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewPrescription, setViewPrescription] = useState(null);

  const fetchPatientData = async () => {
    setLoading(true);
    try {
      const [profRes, apptRes] = await Promise.all([
        api.get('/patient/profile'),
        api.get('/patient/appointments')
      ]);
      setProfile(profRes.data.patient);
      setAppointments(apptRes.data.appointments || []);
    } catch (err) {
      setError('Failed to fetch patient records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 font-semibold">Loading Patient Health Portal...</p>
        </div>
      </div>
    );
  }

  const upcoming = appointments.filter(a => a.status === 'confirmed' || a.status === 'pending');
  const completed = appointments.filter(a => a.status === 'completed');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
            D. Y. Patil Hospital Kolhapur • OPD Patient Card
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">
            Welcome, {profile?.name || user?.name}
          </h1>
          <p className="text-xs text-teal-100 max-w-xl leading-relaxed">
            Manage your medical appointments, review digital consultation notes, and download official doctor prescriptions anytime.
          </p>
        </div>

        <Link
          to="/patient/book"
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 shrink-0 hover:scale-105"
        >
          <Plus className="w-4 h-4 text-slate-950" />
          <span>Book New OPD Appointment</span>
        </Link>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Health Profile Widget */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <span className="text-slate-400 font-medium block text-[11px]">Blood Group</span>
          <strong className="text-rose-600 font-extrabold text-base">{profile?.blood_group || 'Not recorded'}</strong>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <span className="text-slate-400 font-medium block text-[11px]">Kolhapur Locality</span>
          <strong className="text-slate-800 font-bold truncate block">{profile?.address || profile?.city || 'Kolhapur'}</strong>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <span className="text-slate-400 font-medium block text-[11px]">Known Drug Allergies</span>
          <strong className="text-amber-700 font-bold truncate block">{profile?.allergies || 'None recorded'}</strong>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <span className="text-slate-400 font-medium block text-[11px]">Emergency Contact</span>
          <strong className="text-slate-800 font-bold truncate block">{profile?.emergency_contact || 'None listed'}</strong>
        </div>
      </div>

      {/* Two Column Layout: Upcoming Visits vs Recent Prescriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Upcoming Appointments */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600" />
              Upcoming Scheduled Visits ({upcoming.length})
            </h2>
            <Link to="/patient/appointments" className="text-xs font-bold text-teal-600 hover:text-teal-700">
              View All History
            </Link>
          </div>

          <div className="space-y-3">
            {upcoming.map((appt) => (
              <div
                key={appt.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-teal-400 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 text-[11px] font-bold border border-teal-200">
                      {appt.department_name}
                    </span>
                    <StatusBadge status={appt.status} />
                  </div>
                  <h3 className="font-bold text-base text-slate-900">{appt.doctor_name}</h3>
                  <p className="text-xs text-slate-500 font-medium">{appt.specialization} • Room {appt.room_number || 'OPD'}</p>
                  <p className="text-xs text-slate-700 pt-1">
                    <strong>Reason:</strong> {appt.reason}
                  </p>
                </div>

                <div className="text-left sm:text-right shrink-0 bg-slate-50 sm:bg-transparent p-3 sm:p-0 rounded-xl">
                  <div className="flex sm:flex-col items-center sm:items-end justify-between">
                    <span className="text-sm font-black text-slate-900">{appt.appointment_date}</span>
                    <span className="text-xs font-bold text-teal-600">{appt.time_slot}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Fee: ₹{appt.consultation_fee}</p>
                </div>
              </div>
            ))}

            {upcoming.length === 0 && (
              <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center space-y-2">
                <Calendar className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">No active upcoming appointments.</p>
                <p className="text-xs text-slate-500">Need medical consultation? Schedule a visit with our specialists.</p>
                <div className="pt-2">
                  <Link
                    to="/patient/book"
                    className="inline-block px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm"
                  >
                    Schedule an Appointment
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Completed Consultations & Prescriptions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600" />
              Prescriptions & Doctor Notes
            </h2>
            <span className="text-xs text-slate-500">{completed.length} Available</span>
          </div>

          <div className="space-y-3">
            {completed.slice(0, 4).map((c) => (
              <div
                key={c.id}
                className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{c.doctor_name}</span>
                  <span className="text-[11px] text-slate-500">{c.appointment_date}</span>
                </div>

                {c.diagnosis && (
                  <p className="text-xs font-semibold text-emerald-800 bg-emerald-50/80 p-2 rounded-lg border border-emerald-200 truncate">
                    Dx: {c.diagnosis}
                  </p>
                )}

                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">{c.department_name}</span>
                  <button
                    onClick={() => setViewPrescription({
                      ...c,
                      patient_name: profile.name,
                      blood_group: profile.blood_group,
                      patient_city: profile.city
                    })}
                    className="flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-lg border border-teal-200 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Slip</span>
                  </button>
                </div>
              </div>
            ))}

            {completed.length === 0 && (
              <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-300 text-center text-xs text-slate-400">
                No past prescriptions on record yet.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Prescription View Modal */}
      {viewPrescription && (
        <PrescriptionModal
          appointment={viewPrescription}
          onClose={() => setViewPrescription(null)}
        />
      )}

    </div>
  );
};

export default PatientDashboard;
