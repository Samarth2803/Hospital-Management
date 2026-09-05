import React, { useEffect, useState } from 'react';
import { 
  ClipboardList, 
  Search, 
  Calendar, 
  Stethoscope, 
  FileText, 
  CheckCircle2, 
  X, 
  AlertCircle,
  Clock,
  Filter
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import ConsultationModal from '../../components/ConsultationModal';
import PrescriptionModal from '../../components/PrescriptionModal';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [tab, setTab] = useState('all'); // all, upcoming, past
  const [error, setError] = useState('');

  // Modals
  const [activeConsultation, setActiveConsultation] = useState(null);
  const [viewPrescription, setViewPrescription] = useState(null);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (dateFilter) params.date = dateFilter;

      const res = await api.get('/doctor/appointments', { params });
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError('Failed to fetch appointments schedule.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter, dateFilter]);

  const today = new Date().toISOString().split('T')[0];

  const filteredAppointments = appointments.filter((a) => {
    const matchesSearch = 
      a.patient_name.toLowerCase().includes(search.toLowerCase()) ||
      (a.reason && a.reason.toLowerCase().includes(search.toLowerCase())) ||
      (a.patient_phone && a.patient_phone.includes(search));

    if (!matchesSearch) return false;

    if (tab === 'upcoming') {
      return a.appointment_date >= today && a.status !== 'completed' && a.status !== 'cancelled';
    }
    if (tab === 'past') {
      return a.appointment_date < today || a.status === 'completed' || a.status === 'cancelled';
    }

    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-teal-600" />
            My OPD Appointment Schedule
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Clinical consultations, patient queue management, and diagnostic records at D. Y. Patil Hospital.
          </p>
        </div>
        <span className="px-3 py-1 bg-teal-50 text-teal-800 rounded-full font-bold text-xs border border-teal-200 self-start sm:self-auto">
          {filteredAppointments.length} Appointments Found
        </span>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Quick Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
            <button
              onClick={() => setTab('all')}
              className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                tab === 'all' ? 'bg-white text-teal-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Cases ({appointments.length})
            </button>
            <button
              onClick={() => setTab('upcoming')}
              className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                tab === 'upcoming' ? 'bg-white text-teal-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Upcoming & Pending
            </button>
            <button
              onClick={() => setTab('past')}
              className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                tab === 'past' ? 'bg-white text-teal-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Completed / Past
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, complaint, phone..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 text-slate-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800"
            >
              <option value="">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-800"
            />
          </div>
        </div>
      </div>

      {/* Appointments Master Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-3.5 px-4">#ID</th>
                <th className="py-3.5 px-4">Patient Name & Demographics</th>
                <th className="py-3.5 px-4">Date & Time Slot</th>
                <th className="py-3.5 px-4">Complaint / Chief Reason</th>
                <th className="py-3.5 px-4">Clinical Diagnosis</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Consultation Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAppointments.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-400">#{a.id}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 text-sm">{a.patient_name}</p>
                    <p className="text-[11px] text-slate-500">
                      {a.patient_phone || 'N/A'} • <span className="text-rose-600 font-bold">{a.blood_group || 'N/A'}</span>
                    </p>
                    {a.allergies && (
                      <span className="text-amber-700 text-[10px] font-semibold block">
                        ⚠️ {a.allergies}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-800 block">{a.appointment_date}</span>
                    <span className="text-[11px] text-teal-700 font-semibold">{a.time_slot}</span>
                  </td>
                  <td className="py-3.5 px-4 max-w-[220px]">
                    <p className="text-slate-700 truncate" title={a.reason}>{a.reason}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[200px]">
                    {a.diagnosis ? (
                      <span className="text-emerald-800 font-semibold truncate block" title={a.diagnosis}>
                        {a.diagnosis}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">Not diagnosed yet</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {a.status === 'completed' ? (
                      <button
                        onClick={() => setViewPrescription(a)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-lg font-bold border border-teal-200 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Prescription</span>
                      </button>
                    ) : a.status !== 'cancelled' ? (
                      <button
                        onClick={() => setActiveConsultation(a)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold shadow-sm transition-colors"
                      >
                        <Stethoscope className="w-3.5 h-3.5" />
                        <span>Consult & Prescribe</span>
                      </button>
                    ) : (
                      <span className="text-rose-500 font-medium italic text-[11px]">Cancelled</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredAppointments.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400 text-xs">
                    No appointments match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {activeConsultation && (
        <ConsultationModal
          appointment={activeConsultation}
          onClose={() => setActiveConsultation(null)}
          onSuccess={() => fetchAppointments()}
        />
      )}

      {viewPrescription && (
        <PrescriptionModal
          appointment={viewPrescription}
          onClose={() => setViewPrescription(null)}
        />
      )}

    </div>
  );
};

export default DoctorAppointments;
