import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Stethoscope, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Users, 
  AlertCircle,
  FileText,
  UserCheck,
  Building2,
  ArrowRight
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import ConsultationModal from '../../components/ConsultationModal';
import PrescriptionModal from '../../components/PrescriptionModal';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modals
  const [activeConsultation, setActiveConsultation] = useState(null);
  const [viewPrescription, setViewPrescription] = useState(null);

  const fetchDoctorData = async () => {
    setLoading(true);
    try {
      const [profileRes, apptRes] = await Promise.all([
        api.get('/doctor/profile'),
        api.get('/doctor/appointments')
      ]);
      setProfile(profileRes.data.doctor);
      setAppointments(apptRes.data.appointments || []);
      setStats(apptRes.data.stats || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctor dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      await api.patch(`/doctor/appointments/${appointmentId}/status`, { status: newStatus });
      fetchDoctorData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 font-semibold">Loading Doctor OPD Workstation...</p>
        </div>
      </div>
    );
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(a => a.appointment_date === todayStr);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Doctor Profile Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-teal-700/60 border border-teal-400/30 flex items-center justify-center text-white shrink-0">
              <Stethoscope className="w-9 h-9 text-teal-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black">{profile?.name || user?.name}</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase">
                  Faculty OPD
                </span>
              </div>
              <p className="text-sm font-semibold text-teal-200 mt-0.5">
                {profile?.specialization} • {profile?.qualification}
              </p>
              <p className="text-xs text-slate-300 mt-1 flex items-center gap-2">
                <span>📍 {profile?.department_name} ({profile?.room_number || 'Chamber'})</span>
                <span>•</span>
                <span>Hours: {profile?.available_time_start} - {profile?.available_time_end}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/doctor/appointments"
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Calendar className="w-4 h-4" />
              <span>Full Schedule ({appointments.length})</span>
            </Link>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Today's Patients</span>
            <Clock className="w-4 h-4 text-teal-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{stats.todayCount || 0}</h3>
          <p className="text-[10px] text-teal-600 font-semibold mt-1">Scheduled for OPD today</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Pending Consultations</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{stats.pendingCount || 0}</h3>
          <p className="text-[10px] text-amber-600 font-semibold mt-1">Awaiting clinical review</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Completed Visits</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{stats.completedCount || 0}</h3>
          <p className="text-[10px] text-emerald-600 font-semibold mt-1">Prescriptions recorded</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Total Case Load</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{stats.totalCount || 0}</h3>
          <p className="text-[10px] text-blue-600 font-semibold mt-1">Lifetime consultations</p>
        </div>
      </div>

      {/* Today's Consultation Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-teal-600" />
              Today's OPD Consultation Queue ({todayAppointments.length})
            </h2>
            <p className="text-xs text-slate-500">Date: {todayStr} • Kadamwadi Campus</p>
          </div>
          <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200 self-start sm:self-auto">
            OPD Chamber: {profile?.room_number || 'Main OPD'}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {todayAppointments.map((appt) => (
            <div key={appt.id} className="p-5 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-800 text-xs font-mono font-bold">
                    {appt.time_slot}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900">{appt.patient_name}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    Blood: {appt.blood_group || 'N/A'}
                  </span>
                  <StatusBadge status={appt.status} />
                </div>

                <p className="text-xs text-slate-700 font-medium pt-0.5">
                  <strong>Complaint / Reason:</strong> {appt.reason}
                </p>

                <div className="flex flex-wrap gap-4 text-[11px] text-slate-500 pt-1">
                  <span>Phone: {appt.patient_phone || 'N/A'}</span>
                  <span>Address: {appt.address || 'Kolhapur'}</span>
                  {appt.allergies && (
                    <span className="text-amber-700 font-semibold">
                      ⚠️ Allergy: {appt.allergies}
                    </span>
                  )}
                </div>

                {appt.diagnosis && (
                  <p className="text-xs text-emerald-700 font-semibold bg-emerald-50/70 p-2 rounded-lg border border-emerald-200 mt-2">
                    <strong>Recorded Diagnosis:</strong> {appt.diagnosis}
                  </p>
                )}
              </div>

              {/* Consultation Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                {appt.status !== 'completed' && appt.status !== 'cancelled' ? (
                  <>
                    {appt.status === 'pending' && (
                      <button
                        onClick={() => handleStatusChange(appt.id, 'confirmed')}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-200 transition-colors"
                      >
                        Confirm Slot
                      </button>
                    )}
                    <button
                      onClick={() => setActiveConsultation(appt)}
                      className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors"
                    >
                      <Stethoscope className="w-4 h-4" />
                      <span>Consult & Prescribe</span>
                    </button>
                  </>
                ) : appt.status === 'completed' ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setViewPrescription(appt)}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 rounded-lg text-xs font-bold transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      <span>View Prescription</span>
                    </button>
                    <button
                      onClick={() => setActiveConsultation(appt)}
                      className="text-xs text-slate-500 hover:text-slate-800 underline"
                    >
                      Edit Notes
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-rose-500 font-semibold">Cancelled</span>
                )}
              </div>
            </div>
          ))}

          {todayAppointments.length === 0 && (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <Calendar className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-sm font-semibold text-slate-600">No appointments scheduled for today yet.</p>
              <p className="text-xs text-slate-400">Upcoming days or patient walk-ins will appear here.</p>
            </div>
          )}
        </div>
      </div>

      {/* Consultation Builder Modal */}
      {activeConsultation && (
        <ConsultationModal
          appointment={activeConsultation}
          onClose={() => setActiveConsultation(null)}
          onSuccess={() => {
            fetchDoctorData();
          }}
        />
      )}

      {/* Printable Prescription Modal */}
      {viewPrescription && (
        <PrescriptionModal
          appointment={viewPrescription}
          onClose={() => setViewPrescription(null)}
        />
      )}

    </div>
  );
};

export default DoctorDashboard;
