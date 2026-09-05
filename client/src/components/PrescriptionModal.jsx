import React from 'react';
import { X, Printer, Stethoscope, Building2, Calendar, User, HeartPulse } from 'lucide-react';

const PrescriptionModal = ({ appointment, onClose }) => {
  if (!appointment) return null;

  let prescriptionList = [];
  try {
    if (typeof appointment.prescription === 'string') {
      prescriptionList = JSON.parse(appointment.prescription);
    } else if (Array.isArray(appointment.prescription)) {
      prescriptionList = appointment.prescription;
    }
  } catch (e) {
    prescriptionList = [];
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Action Bar (Hidden in Print) */}
        <div className="no-print flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2 text-teal-800 font-bold">
            <Stethoscope className="w-5 h-5 text-teal-600" />
            <span>Official Clinical Prescription Slip</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Download</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Prescription Content */}
        <div id="printable-prescription" className="p-8 bg-white text-slate-900 font-sans">
          {/* Official Letterhead */}
          <div className="border-b-2 border-teal-800 pb-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-teal-800 flex items-center justify-center text-white">
                  <Building2 className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-xl font-black tracking-tight text-teal-950 uppercase">
                    D. Y. Patil Medical College, Hospital & Research Centre
                  </h1>
                  <p className="text-xs font-bold text-teal-800">
                    D. Y. Patil Education Society (Deemed to be University), Kolhapur
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Kadamwadi, Kolhapur - 416003, Maharashtra | Tel: 0231-2601234 | opd@dypatil.edu
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-2.5 py-1 bg-teal-50 border border-teal-300 text-teal-800 rounded font-mono text-xs font-bold">
                  OPD #{appointment.id}
                </span>
                <p className="text-[11px] text-slate-500 mt-1 font-medium">
                  Date: {appointment.appointment_date}
                </p>
              </div>
            </div>
          </div>

          {/* Doctor & Patient Two-Column Summary */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs mb-6">
            <div>
              <p className="font-extrabold text-teal-900 uppercase text-[10px] tracking-wider mb-1">Attending Consultant</p>
              <p className="font-bold text-sm text-slate-900">{appointment.doctor_name}</p>
              <p className="text-slate-600 font-medium">{appointment.qualification || appointment.specialization}</p>
              <p className="text-slate-500">{appointment.department_name} ({appointment.room_number || 'OPD Clinic'})</p>
            </div>
            <div>
              <p className="font-extrabold text-teal-900 uppercase text-[10px] tracking-wider mb-1">Patient Details</p>
              <p className="font-bold text-sm text-slate-900">{appointment.patient_name}</p>
              <p className="text-slate-600 font-medium">
                Blood Group: <strong className="text-rose-600">{appointment.blood_group || 'N/A'}</strong> | Gender: {appointment.gender || 'N/A'}
              </p>
              <p className="text-slate-500">Location: {appointment.patient_city || 'Kolhapur'}</p>
            </div>
          </div>

          {/* Diagnosis & Clinical Findings */}
          <div className="space-y-4 mb-6">
            {appointment.diagnosis && (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1 flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5 text-rose-500" />
                  Primary Clinical Diagnosis:
                </h3>
                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg text-xs font-semibold text-slate-800">
                  {appointment.diagnosis}
                </div>
              </div>
            )}

            {appointment.doctor_notes && (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
                  Doctor's Clinical Observations / Vitals:
                </h3>
                <p className="text-xs text-slate-700 p-3 bg-slate-50 rounded-lg border border-slate-200 whitespace-pre-wrap leading-relaxed">
                  {appointment.doctor_notes}
                </p>
              </div>
            )}
          </div>

          {/* Rx Medications */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-black text-teal-900 flex items-center gap-1">
                <span className="font-serif italic text-lg text-teal-700">℞</span> Prescribed Medications
              </h3>
              <span className="text-[10px] text-slate-500">Take strictly as directed by physician</span>
            </div>

            {prescriptionList && prescriptionList.length > 0 ? (
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Medicine & Strength</th>
                      <th className="py-2.5 px-3">Dosage / Instructions</th>
                      <th className="py-2.5 px-3">Timing</th>
                      <th className="py-2.5 px-3">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {prescriptionList.map((item, index) => (
                      <tr key={index} className="hover:bg-slate-50/80">
                        <td className="py-2.5 px-3 font-bold text-slate-400">{index + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{item.medicine || item.name}</td>
                        <td className="py-2.5 px-3 text-slate-700">{item.dosage}</td>
                        <td className="py-2.5 px-3 text-slate-600 font-medium">
                          <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 text-[11px]">
                            {item.timing || 'After Food'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 font-medium">{item.duration || 'As directed'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-4 border border-dashed border-slate-300 rounded-lg text-center text-xs text-slate-500">
                No formal medications recorded for this consultation.
              </div>
            )}
          </div>

          {/* Footer & Signature */}
          <div className="pt-8 border-t border-slate-200 mt-8 flex items-end justify-between text-xs">
            <div>
              <p className="text-[10px] text-slate-400 font-medium">
                * Note: In case of acute symptom aggravation, immediately report to Casualty Ward (Ground Floor).
              </p>
              <p className="text-[10px] text-slate-400">Valid for 30 days from date of issue.</p>
            </div>
            <div className="text-center">
              <div className="w-36 border-b border-slate-400 pb-1 mb-1 font-signature text-slate-700 italic font-semibold">
                {appointment.doctor_name}
              </div>
              <p className="font-bold text-slate-800 text-[11px]">Authorised Medical Officer</p>
              <p className="text-[10px] text-slate-500">D. Y. Patil Hospital Kolhapur</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PrescriptionModal;
