import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  User, 
  HeartPulse, 
  MapPin, 
  PhoneCall, 
  ShieldAlert, 
  CheckCircle2, 
  AlertCircle,
  Save
} from 'lucide-react';
import api from '../../services/api';

const PatientProfile = () => {
  const { user, updateCurrentUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    dob: '',
    gender: 'Male',
    blood_group: 'B+',
    address: '',
    city: 'Kolhapur',
    pincode: '416003',
    emergency_contact: '',
    allergies: '',
    medical_history: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await api.get('/patient/profile');
        const pat = res.data.patient;
        setFormData({
          name: pat.name || '',
          phone: pat.phone || '',
          dob: pat.dob || '',
          gender: pat.gender || 'Male',
          blood_group: pat.blood_group || 'B+',
          address: pat.address || '',
          city: pat.city || 'Kolhapur',
          pincode: pat.pincode || '416003',
          emergency_contact: pat.emergency_contact || '',
          allergies: pat.allergies || '',
          medical_history: pat.medical_history || ''
        });
      } catch (err) {
        setError('Failed to fetch profile details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await api.put('/patient/profile', formData);
      setSuccess('Medical profile updated successfully.');
      if (user) {
        updateCurrentUser({ ...user, name: formData.name, phone: formData.phone });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <User className="w-6 h-6 text-teal-600" />
          Patient Medical Profile & Health Card
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Keep your clinical data updated for accurate consultations at D. Y. Patil Hospital Kolhapur.
        </p>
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

      <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6 text-xs">
        
        {/* Personal Details */}
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 mb-3 pb-1 border-b border-slate-100">
            Personal & Contact Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Full Patient Name</label>
              <input
                type="text"
                required
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Contact Phone Number</label>
              <input
                type="tel"
                required
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Clinical Demographics */}
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 mb-3 pb-1 border-b border-slate-100 flex items-center gap-1.5">
            <HeartPulse className="w-4 h-4 text-rose-500" />
            Clinical Demographics
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Blood Group</label>
              <select
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-bold text-rose-600"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>
        </div>

        {/* Address in Kolhapur */}
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 mb-3 pb-1 border-b border-slate-100 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-600" />
            Local Address & Emergency Contact
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Kolhapur Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">City / Pincode</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-bold text-slate-700 mb-1">Emergency Contact (Name & Phone)</label>
              <input
                type="text"
                name="emergency_contact"
                value={formData.emergency_contact}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Medical History & Allergies */}
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 mb-3 pb-1 border-b border-slate-100 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            Allergies & Chronic Medical History
          </h3>
          <div className="space-y-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Known Drug Allergies</label>
              <input
                type="text"
                name="allergies"
                value={formData.allergies}
                onChange={handleChange}
                placeholder="e.g. Penicillin, Sulfa"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Chronic Illnesses / Ongoing Conditions</label>
              <textarea
                rows="2"
                name="medical_history"
                value={formData.medical_history}
                onChange={handleChange}
                placeholder="e.g. Hypertension, Diabetes Type 2, Asthma"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900"
              ></textarea>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-md transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Health Profile'}</span>
          </button>
        </div>
      </form>

    </div>
  );
};

export default PatientProfile;
