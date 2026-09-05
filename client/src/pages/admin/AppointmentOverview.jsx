import React, { useEffect, useState } from 'react';
import { 
  ClipboardList, 
  Search, 
  Calendar, 
  FileText, 
  Filter, 
  AlertCircle,
  Building2,
  Stethoscope,
  Clock
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import PrescriptionModal from '../../components/PrescriptionModal';

const AppointmentOverview = () => {
  const [appointments, setAppointments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [error, setError] = useState('');
  const [viewPrescription, setViewPrescription] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (deptFilter) params.department_id = deptFilter;
      if (dateFilter) params.date = dateFilter;

      const [apptRes, deptRes] = await Promise.all([
        api.get('/admin/appointments', { params }),
        api.get('/departments')
      ]);

      setAppointments(apptRes.data.appointments || []);
      setDepartments(deptRes.data.departments || []);
    } catch (err) {
      setError('Failed to fetch appointments overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter, deptFilter, dateFilter]);

  const filtered = appointments.filter((a) => {
    const q = search.toLowerCase();
    return (
      a.patient_name.toLowerCase().includes(q) ||
      a.doctor_name.toLowerCase().includes(q) ||
      a.department_name.toLowerCase().includes(q) ||
      (a.reason && a.reason.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-teal-600" />
            Master OPD Appointments Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time appointment schedule across all clinical wings at D. Y. Patil Hospital Kolhapur.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full font-bold text-xs border border-slate-200">
            {filtered.length} Appointments Found
          </span>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <div className="relative sm:col-span-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, doctor, reason..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 text-slate-800"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 text-slate-800"
          >
            <option value="">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 text-slate-800"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 text-slate-800"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-3.5 px-4">#ID</th>
                <th className="py-3.5 px-4">Patient Info</th>
                <th className="py-3.5 px-4">Consultant Doctor</th>
                <th className="py-3.5 px-4">Department & Room</th>
                <th className="py-3.5 px-4">Date & Slot</th>
                <th className="py-3.5 px-4">Reason for Visit</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-400">#{a.id}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 text-sm">{a.patient_name}</p>
                    <p className="text-[11px] text-slate-500">{a.patient_phone || 'No phone'} • {a.blood_group || 'Blood N/A'}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-800">{a.doctor_name}</p>
                    <p className="text-[11px] text-teal-700">{a.specialization}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-800 block">{a.department_name}</span>
                    <span className="text-[10px] text-slate-500">📍 {a.room_number || 'OPD'}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-800 block">{a.appointment_date}</span>
                    <span className="text-[11px] text-teal-600 font-semibold">{a.time_slot}</span>
                  </td>
                  <td className="py-3.5 px-4 max-w-[200px]">
                    <p className="truncate text-slate-700" title={a.reason}>{a.reason}</p>
                    {a.diagnosis && (
                      <p className="text-[10px] text-emerald-700 font-semibold truncate mt-0.5" title={`Diagnosis: ${a.diagnosis}`}>
                        Dx: {a.diagnosis}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {a.status === 'completed' ? (
                      <button
                        onClick={() => setViewPrescription(a)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-lg font-bold text-xs transition-colors border border-teal-200"
                        title="View Official Prescription"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Prescription</span>
                      </button>
                    ) : (
                      <span className="text-slate-400 text-[11px] italic">Not completed</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400 text-xs">
                    No appointments match the given filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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

export default AppointmentOverview;
