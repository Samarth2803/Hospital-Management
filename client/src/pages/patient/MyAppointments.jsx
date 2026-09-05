import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ClipboardList, 
  Calendar, 
  Clock, 
  FileText, 
  XCircle, 
  AlertCircle, 
  CheckCircle2, 
  Plus, 
  Stethoscope,
  Building2
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import PrescriptionModal from '../../components/PrescriptionModal';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewPrescription, setViewPrescription] = useState(null);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/patient/appointments');
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError('Failed to fetch appointment history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async (appointmentId) => {
    const reason = window.prompt('Please provide a reason for cancelling this appointment:');
    if (reason === null) return; // User pressed Cancel

    try {
      await api.post(`/appointments/${appointmentId}/cancel`, {
        reason: reason.trim() || 'Patient requested cancellation'
      });
      setSuccess('Appointment successfully cancelled.');
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel appointment.');
    }
  };

  const filtered = appointments.filter(a => {
    if (!statusFilter) return true;
    return a.status === statusFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-teal-600" />
            My Hospital Appointments History
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track consultation status, download official prescriptions, and manage upcoming hospital visits.
          </p>
        </div>
        <Link
          to="/patient/book"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Book Another Visit</span>
        </Link>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-sm text-xs overflow-x-auto">
        <button
          onClick={() => setStatusFilter('')}
          className={`px-4 py-1.5 rounded-lg font-bold transition-colors ${
            statusFilter === '' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Appointments ({appointments.length})
        </button>
        <button
          onClick={() => setStatusFilter('confirmed')}
          className={`px-4 py-1.5 rounded-lg font-bold transition-colors ${
            statusFilter === 'confirmed' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Confirmed
        </button>
        <button
          onClick={() => setStatusFilter('completed')}
          className={`px-4 py-1.5 rounded-lg font-bold transition-colors ${
            statusFilter === 'completed' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Completed
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`px-4 py-1.5 rounded-lg font-bold transition-colors ${
            statusFilter === 'pending' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setStatusFilter('cancelled')}
          className={`px-4 py-1.5 rounded-lg font-bold transition-colors ${
            statusFilter === 'cancelled' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Cancelled
        </button>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {filtered.map((appt) => (
          <div
            key={appt.id}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-300 transition-colors"
          >
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-slate-400 text-xs">#{appt.id}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 text-xs font-bold border border-teal-200">
                  {appt.department_name}
                </span>
                <StatusBadge status={appt.status} />
              </div>

              <div>
                <h3 className="text-base font-black text-slate-900">{appt.doctor_name}</h3>
                <p className="text-xs text-slate-500 font-medium">
                  {appt.specialization} • Chamber: {appt.room_number || 'OPD'}
                </p>
              </div>

              <p className="text-xs text-slate-700">
                <strong>Chief Complaint:</strong> {appt.reason}
              </p>

              {appt.diagnosis && (
                <div className="p-2.5 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs text-emerald-900">
                  <strong>Diagnosis:</strong> {appt.diagnosis}
                </div>
              )}

              {appt.cancellation_reason && (
                <p className="text-xs text-rose-600 italic">
                  <strong>Cancellation Note:</strong> {appt.cancellation_reason}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-3 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
              <div className="text-left md:text-right">
                <span className="text-sm font-black text-slate-900 block">{appt.appointment_date}</span>
                <span className="text-xs font-bold text-teal-600">{appt.time_slot}</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Fee: ₹{appt.consultation_fee}</p>
              </div>

              <div className="flex items-center gap-2">
                {appt.status === 'completed' && (
                  <button
                    onClick={() => setViewPrescription(appt)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>View Prescription</span>
                  </button>
                )}

                {(appt.status === 'pending' || appt.status === 'confirmed') && (
                  <button
                    onClick={() => handleCancel(appt.id)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold border border-rose-200 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Cancel Visit</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
            <Calendar className="w-10 h-10 mx-auto text-slate-300" />
            <h3 className="text-sm font-bold text-slate-700">No appointments found in this category.</h3>
            <Link
              to="/patient/book"
              className="inline-block px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm"
            >
              Book an OPD Appointment
            </Link>
          </div>
        )}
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

export default MyAppointments;
