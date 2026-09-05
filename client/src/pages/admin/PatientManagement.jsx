import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Search, 
  Trash2, 
  AlertCircle, 
  CheckCircle2, 
  HeartPulse, 
  MapPin, 
  PhoneCall, 
  ShieldAlert,
  Calendar
} from 'lucide-react';
import api from '../../services/api';

const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/patients');
      setPatients(res.data.patients || []);
    } catch (err) {
      setError('Failed to fetch patient records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleDeletePatient = async (patientId, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete records for patient ${name}?`)) {
      return;
    }
    try {
      await api.delete(`/admin/patients/${patientId}`);
      setSuccess(`Patient records for ${name} deleted.`);
      fetchPatients();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete patient.');
    }
  };

  const filteredPatients = patients.filter((pat) => {
    return (
      pat.name.toLowerCase().includes(search.toLowerCase()) ||
      pat.email.toLowerCase().includes(search.toLowerCase()) ||
      (pat.phone && pat.phone.includes(search)) ||
      (pat.blood_group && pat.blood_group.toLowerCase().includes(search.toLowerCase())) ||
      (pat.address && pat.address.toLowerCase().includes(search.toLowerCase()))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-teal-600" />
            Patient Health Records & Registry
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Registered patients across Kolhapur district, emergency contacts, blood groups, and medical backgrounds.
          </p>
        </div>
        <span className="px-3 py-1 bg-blue-50 text-blue-800 rounded-full font-bold text-xs border border-blue-200 self-start sm:self-auto">
          {patients.length} Total Patients
        </span>
      </div>

      {/* Notifications */}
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

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient by name, email, Kolhapur address, phone, or blood group (e.g. B+, Rajarampuri)..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none text-slate-800"
          />
        </div>
      </div>

      {/* Patients Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-3.5 px-4">#ID</th>
                <th className="py-3.5 px-4">Patient Name & Contact</th>
                <th className="py-3.5 px-4">Kolhapur Address</th>
                <th className="py-3.5 px-4">Blood Group</th>
                <th className="py-3.5 px-4">Allergies & History</th>
                <th className="py-3.5 px-4 text-center">OPD Visits</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.map((pat) => (
                <tr key={pat.patient_id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-400">#{pat.patient_id}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 text-sm">{pat.name}</p>
                    <p className="text-[11px] text-slate-500">{pat.phone || 'No phone'} • {pat.email}</p>
                    <p className="text-[10px] text-slate-400">Gender: {pat.gender || 'N/A'}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[200px]">
                    <p className="font-medium text-slate-800 truncate" title={pat.address}>{pat.address || 'Kolhapur'}</p>
                    <p className="text-[10px] text-slate-500">{pat.city}, {pat.pincode}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      {pat.blood_group || 'Unknown'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 max-w-[220px]">
                    {pat.allergies && (
                      <p className="text-amber-700 text-[11px] font-semibold truncate" title={`Allergies: ${pat.allergies}`}>
                        ⚠️ {pat.allergies}
                      </p>
                    )}
                    {pat.medical_history ? (
                      <p className="text-slate-600 text-[10px] truncate mt-0.5" title={pat.medical_history}>
                        {pat.medical_history}
                      </p>
                    ) : (
                      <span className="text-slate-400 text-[10px]">No chronic conditions</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="font-mono font-bold text-slate-900 px-2 py-1 bg-slate-100 rounded-md">
                      {pat.total_appointments}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleDeletePatient(pat.patient_id, pat.name)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Patient Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400 text-xs">
                    No patient records found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default PatientManagement;
