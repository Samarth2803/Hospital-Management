import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Search, 
  History, 
  Calendar, 
  FileText, 
  AlertCircle, 
  HeartPulse, 
  MapPin, 
  PhoneCall, 
  X,
  Clock
} from 'lucide-react';
import api from '../../services/api';
import PrescriptionModal from '../../components/PrescriptionModal';

const DoctorPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  // Selected patient history modal
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [patientHistory, setPatientHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [viewPrescription, setViewPrescription] = useState(null);

  useEffect(() => {
    const fetchPatients = async () => {
      setLoading(true);
      try {
        const res = await api.get('/doctor/patients');
        setPatients(res.data.patients || []);
      } catch (err) {
        setError('Failed to fetch patient records.');
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

  const handleOpenHistory = async (patientId) => {
    setSelectedPatientId(patientId);
    setHistoryLoading(true);
    try {
      const res = await api.get(`/doctor/patients/${patientId}/history`);
      setPatientHistory(res.data);
    } catch (err) {
      alert('Failed to load patient history.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const filteredPatients = patients.filter((p) => {
    return (
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      (p.phone && p.phone.includes(search)) ||
      (p.city && p.city.toLowerCase().includes(search.toLowerCase()))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-teal-600" />
            My Treated Patients & Case Records
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Longitudinal medical history and consultation timeline of patients under your care at D. Y. Patil Hospital.
          </p>
        </div>
        <span className="px-3 py-1 bg-teal-50 text-teal-800 rounded-full font-bold text-xs border border-teal-200 self-start sm:self-auto">
          {patients.length} Patient Cases
        </span>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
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
            placeholder="Search patient by name, phone, or Kolhapur locality..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-teal-500 text-slate-800"
          />
        </div>
      </div>

      {/* Patient Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.map((pat) => (
          <div key={pat.patient_id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-teal-500/50 transition-all">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-base text-slate-900">{pat.name}</h3>
                  <p className="text-xs text-slate-500">{pat.phone || 'No phone'}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-50 text-rose-700 border border-rose-200">
                  {pat.blood_group || 'N/A'}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-700 border border-slate-100">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{pat.address || pat.city || 'Kolhapur'}</span>
                </p>
                {pat.allergies && (
                  <p className="text-amber-800 font-semibold text-[11px] truncate">
                    ⚠️ Allergy: {pat.allergies}
                  </p>
                )}
                {pat.medical_history && (
                  <p className="text-slate-600 text-[11px] truncate">
                    Hx: {pat.medical_history}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                <span>Total OPD Visits: <strong className="text-slate-900">{pat.visit_count}</strong></span>
                <span>Last Seen: <strong className="text-teal-700">{pat.last_visit_date || 'N/A'}</strong></span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100">
              <button
                onClick={() => handleOpenHistory(pat.patient_id)}
                className="w-full py-2 px-3 text-center text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
              >
                <History className="w-3.5 h-3.5" />
                <span>View Longitudinal Medical History</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Patient History Modal */}
      {selectedPatientId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-teal-600" />
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {patientHistory?.patient?.name}'s Medical Record History
                  </h3>
                  <p className="text-xs text-slate-500">
                    Blood: <strong className="text-rose-600">{patientHistory?.patient?.blood_group || 'N/A'}</strong> • {patientHistory?.patient?.city || 'Kolhapur'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => { setSelectedPatientId(null); setPatientHistory(null); }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 overflow-y-auto space-y-4 text-xs flex-1">
              {historyLoading ? (
                <div className="p-8 text-center text-slate-400">Loading visit history...</div>
              ) : patientHistory?.pastAppointments?.length > 0 ? (
                patientHistory.pastAppointments.map((past) => (
                  <div key={past.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-xs">Date: {past.appointment_date} ({past.time_slot})</span>
                        <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 text-[10px] font-bold border border-teal-200">
                          {past.department_name}
                        </span>
                      </div>
                      {past.prescription && (
                        <button
                          onClick={() => setViewPrescription({
                            ...past,
                            patient_name: patientHistory.patient.name,
                            blood_group: patientHistory.patient.blood_group,
                            patient_city: patientHistory.patient.city
                          })}
                          className="flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-white border border-teal-200 px-2.5 py-1 rounded-lg hover:bg-teal-50"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View Slip
                        </button>
                      )}
                    </div>

                    <p className="text-slate-700"><strong>Chief Complaint:</strong> {past.reason}</p>

                    {past.diagnosis && (
                      <p className="text-emerald-800 font-semibold bg-emerald-50/80 p-2 rounded-lg border border-emerald-200">
                        <strong>Diagnosis:</strong> {past.diagnosis}
                      </p>
                    )}

                    {past.doctor_notes && (
                      <p className="text-slate-600 bg-white p-2 rounded-lg border border-slate-200 whitespace-pre-wrap">
                        <strong>Doctor Notes:</strong> {past.doctor_notes}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-center py-6">No previous consultation logs found.</p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => { setSelectedPatientId(null); setPatientHistory(null); }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
              >
                Close History
              </button>
            </div>

          </div>
        </div>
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

export default DoctorPatients;
