import React, { useState } from 'react';
import { X, Plus, Trash2, CheckCircle2, Stethoscope, AlertCircle, FileText } from 'lucide-react';
import api from '../services/api';

const ConsultationModal = ({ appointment, onClose, onSuccess }) => {
  const [diagnosis, setDiagnosis] = useState(appointment?.diagnosis || '');
  const [doctorNotes, setDoctorNotes] = useState(appointment?.doctor_notes || '');
  const [medicines, setMedicines] = useState(() => {
    try {
      if (appointment?.prescription) {
        return typeof appointment.prescription === 'string'
          ? JSON.parse(appointment.prescription)
          : appointment.prescription;
      }
    } catch (e) {}
    return [{ medicine: '', dosage: '1 tablet once daily', timing: 'After Meals', duration: '7 days' }];
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!appointment) return null;

  const handleAddMedicine = () => {
    setMedicines([
      ...medicines,
      { medicine: '', dosage: '1 tablet twice daily', timing: 'After Meals', duration: '5 days' }
    ]);
  };

  const handleRemoveMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!diagnosis.trim() && !doctorNotes.trim()) {
      setError('Please provide at least a diagnosis or clinical consultation notes.');
      return;
    }

    // Filter out empty medicines
    const validMedicines = medicines.filter(m => m.medicine.trim() !== '');

    setLoading(true);
    try {
      await api.post(`/doctor/appointments/${appointment.id}/consultation`, {
        diagnosis: diagnosis.trim(),
        doctor_notes: doctorNotes.trim(),
        prescription: validMedicines
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save consultation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-teal-800 text-white">
          <div className="flex items-center gap-2.5">
            <Stethoscope className="w-5 h-5 text-teal-300" />
            <div>
              <h2 className="font-bold text-base leading-tight">Patient Clinical Consultation & Prescription</h2>
              <p className="text-xs text-teal-200">D. Y. Patil Hospital OPD #{appointment.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-teal-200 hover:text-white rounded-lg hover:bg-teal-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Patient Summary Header */}
        <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-slate-500 font-medium block">Patient:</span>
            <strong className="text-slate-900 text-sm">{appointment.patient_name}</strong>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Blood Group:</span>
            <strong className="text-rose-600">{appointment.blood_group || 'Not specified'}</strong>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Allergies:</span>
            <strong className="text-amber-700">{appointment.allergies || 'None recorded'}</strong>
          </div>
          <div>
            <span className="text-slate-500 font-medium block">Visit Reason:</span>
            <span className="text-slate-800 truncate block" title={appointment.reason}>{appointment.reason}</span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Diagnosis */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Clinical Diagnosis <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="e.g. Stage 1 Essential Hypertension with exertional angina"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 font-medium"
            />
          </div>

          {/* Doctor Observations / Clinical Notes */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Doctor Observations, Vitals & Treatment Plan
            </label>
            <textarea
              rows="3"
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              placeholder="e.g. BP: 130/85 mmHg, Pulse: 72 bpm. Chest clear. Advised low sodium diet and brisk morning walk 30 mins."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-800 text-xs leading-relaxed"
            ></textarea>
          </div>

          {/* Prescriptions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-bold text-slate-800 flex items-center gap-1.5">
                <span className="text-teal-700 font-serif italic text-base">℞</span> Prescribe Medications
              </label>
              <button
                type="button"
                onClick={handleAddMedicine}
                className="flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-lg transition-colors border border-teal-200"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Medicine
              </button>
            </div>

            <div className="space-y-3">
              {medicines.map((med, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-2 items-start sm:items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div className="flex-1 w-full">
                    <input
                      type="text"
                      value={med.medicine}
                      onChange={(e) => handleMedicineChange(index, 'medicine', e.target.value)}
                      placeholder="Medicine name (e.g. Tab. Telmisartan 40mg)"
                      className="w-full px-3 py-1.5 text-xs bg-white rounded border border-slate-300 focus:ring-1 focus:ring-teal-500 text-slate-900 font-semibold"
                    />
                  </div>
                  <div className="w-full sm:w-40">
                    <input
                      type="text"
                      value={med.dosage}
                      onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                      placeholder="Dosage (e.g. 1 tab OD)"
                      className="w-full px-3 py-1.5 text-xs bg-white rounded border border-slate-300 focus:ring-1 focus:ring-teal-500 text-slate-700"
                    />
                  </div>
                  <div className="w-full sm:w-32">
                    <select
                      value={med.timing}
                      onChange={(e) => handleMedicineChange(index, 'timing', e.target.value)}
                      className="w-full px-2 py-1.5 text-xs bg-white rounded border border-slate-300 focus:ring-1 focus:ring-teal-500 text-slate-700"
                    >
                      <option value="After Meals">After Meals</option>
                      <option value="Before Meals">Before Meals</option>
                      <option value="With Meals">With Meals</option>
                      <option value="At Bedtime">At Bedtime</option>
                      <option value="SOS (As needed)">SOS (As needed)</option>
                    </select>
                  </div>
                  <div className="w-full sm:w-28">
                    <input
                      type="text"
                      value={med.duration}
                      onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                      placeholder="Duration (e.g. 15 days)"
                      className="w-full px-3 py-1.5 text-xs bg-white rounded border border-slate-300 focus:ring-1 focus:ring-teal-500 text-slate-700"
                    />
                  </div>
                  {medicines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedicine(index)}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                      title="Remove medicine"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-lg shadow-md shadow-teal-500/20 disabled:opacity-50 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              {loading ? 'Saving Consultation...' : 'Complete & Issue Prescription'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default ConsultationModal;
