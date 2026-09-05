import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Stethoscope, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  IndianRupee, 
  ArrowUpRight, 
  AlertCircle,
  Building2,
  Plus
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-500 font-semibold">Loading D. Y. Patil Admin Metrics...</p>
        </div>
      </div>
    );
  }

  const { stats, deptDistribution, recentAppointments } = data || {
    stats: {},
    deptDistribution: [],
    recentAppointments: []
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Hospital Executive Overview
            </h1>
            <span className="bg-purple-100 text-purple-800 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full">
              Superintendent
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time OPD performance, clinical schedules, and patient intake analytics for D. Y. Patil Hospital Kolhapur.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/admin/doctors"
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Consultant Doctor</span>
          </Link>
          <Link
            to="/admin/appointments"
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
          >
            <Calendar className="w-4 h-4" />
            <span>Master Schedule</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 5 High-Level KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Doctors</p>
            <h3 className="text-2xl font-black text-slate-900">{stats.totalDoctors}</h3>
            <span className="text-[10px] text-teal-600 font-semibold">Senior Faculty</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Registered Patients</p>
            <h3 className="text-2xl font-black text-slate-900">{stats.totalPatients}</h3>
            <span className="text-[10px] text-blue-600 font-semibold">Kolhapur Region</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Bookings</p>
            <h3 className="text-2xl font-black text-slate-900">{stats.totalAppointments}</h3>
            <span className="text-[10px] text-indigo-600 font-semibold">{stats.pendingAppointments} Pending</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Consultations Done</p>
            <h3 className="text-2xl font-black text-slate-900">{stats.completedAppointments}</h3>
            <span className="text-[10px] text-emerald-600 font-semibold">Prescriptions Issued</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">OPD Collection</p>
            <h3 className="text-2xl font-black text-slate-900">₹{stats.totalRevenue.toLocaleString('en-IN')}</h3>
            <span className="text-[10px] text-amber-700 font-semibold">Consultation Fees</span>
          </div>
        </div>
      </div>

      {/* Department Distribution & Appointments Status Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Department Breakdown */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-teal-600" />
              Department-wise Patient Inflow
            </h3>
            <span className="text-[10px] text-slate-500 uppercase font-bold">OPD Distribution</span>
          </div>

          <div className="space-y-3.5">
            {deptDistribution.map((dept, index) => {
              const maxAppointments = Math.max(...deptDistribution.map(d => d.appointment_count), 1);
              const percent = Math.round((dept.appointment_count / maxAppointments) * 100);

              return (
                <div key={index} className="text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-700 mb-1">
                    <span className="truncate max-w-[280px]">{dept.name}</span>
                    <span className="font-mono font-bold text-slate-900">{dept.appointment_count} visits</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-600 transition-all duration-500"
                      style={{ width: `${Math.max(percent, 8)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Appointment Status Cards */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-600" />
              Appointment Status Breakdown
            </h3>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-xs font-bold text-emerald-800 uppercase block">Confirmed</span>
                <p className="text-2xl font-black text-emerald-900 mt-1">{stats.confirmedAppointments}</p>
                <p className="text-[10px] text-emerald-700 mt-1">Scheduled for consultation</p>
              </div>

              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                <span className="text-xs font-bold text-blue-800 uppercase block">Completed</span>
                <p className="text-2xl font-black text-blue-900 mt-1">{stats.completedAppointments}</p>
                <p className="text-[10px] text-blue-700 mt-1">Diagnosed & notes recorded</p>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-xs font-bold text-amber-800 uppercase block">Pending Review</span>
                <p className="text-2xl font-black text-amber-900 mt-1">{stats.pendingAppointments}</p>
                <p className="text-[10px] text-amber-700 mt-1">Awaiting doctor confirmation</p>
              </div>

              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                <span className="text-xs font-bold text-rose-800 uppercase block">Cancelled</span>
                <p className="text-2xl font-black text-rose-900 mt-1">{stats.cancelledAppointments}</p>
                <p className="text-[10px] text-rose-700 mt-1">Rescheduled or patient opted out</p>
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center justify-between text-slate-600">
            <span>Overall Consultation Completion Rate:</span>
            <strong className="text-teal-800 font-bold text-sm">
              {stats.totalAppointments > 0 
                ? `${Math.round((stats.completedAppointments / stats.totalAppointments) * 100)}%` 
                : '0%'}
            </strong>
          </div>
        </div>

      </div>

      {/* Recent Appointments Activity Feed */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Recent OPD Appointments</h3>
            <p className="text-xs text-slate-500">Latest scheduled visits across hospital departments</p>
          </div>
          <Link
            to="/admin/appointments"
            className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
          >
            View All ({stats.totalAppointments}) <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-3 px-4">#ID</th>
                <th className="py-3 px-4">Patient Name</th>
                <th className="py-3 px-4">Consultant Doctor</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Date & Slot</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentAppointments.map((appt) => (
                <tr key={appt.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-500">#{appt.id}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{appt.patient_name}</p>
                    <p className="text-[11px] text-slate-500">{appt.patient_phone || 'No phone'}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-800">{appt.doctor_name}</p>
                    <p className="text-[11px] text-teal-600">{appt.specialization}</p>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-700">{appt.department_name}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-medium text-slate-800 block">{appt.appointment_date}</span>
                    <span className="text-[11px] text-slate-500">{appt.time_slot}</span>
                  </td>
                  <td className="py-3.5 px-4 max-w-[200px] truncate text-slate-600" title={appt.reason}>
                    {appt.reason}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <StatusBadge status={appt.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
