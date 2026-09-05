import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Calendar, 
  Stethoscope, 
  HeartPulse, 
  ShieldCheck, 
  Clock, 
  Award, 
  PhoneCall, 
  MapPin, 
  CheckCircle2, 
  ArrowRight,
  UserCheck,
  Brain,
  Bone,
  Baby,
  Activity,
  Sparkles
} from 'lucide-react';
import api from '../services/api';

const deptIcons = {
  CARDIO: HeartPulse,
  ORTHO: Bone,
  NEURO: Brain,
  PEDIA: Baby,
  OBGYN: Activity,
  GENMED: Stethoscope,
  DERMA: Sparkles
};

const LandingPage = () => {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes, docRes] = await Promise.all([
          api.get('/departments'),
          api.get('/appointments/doctors')
        ]);
        setDepartments(deptRes.data.departments || []);
        setDoctors(docRes.data.doctors || []);
      } catch (err) {
        console.error('Failed to load landing page data:', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-900 via-teal-800 to-slate-900 text-white pt-16 pb-24">
        {/* Background glow graphics */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                NABH Accredited Tertiary Care Hospital • Kolhapur
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]">
                Advanced Healthcare with <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300">Compassion & Precision</span>
              </h1>

              <p className="text-base sm:text-lg text-teal-100 max-w-2xl font-normal leading-relaxed">
                Welcome to <strong>D. Y. Patil Hospital & Research Centre, Kolhapur</strong>. Serving Western Maharashtra with 1,200+ multi-specialty beds, 24x7 trauma care, superspecialist OPDs, and cutting-edge medical technologies.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <Link
                  to="/patient/book"
                  className="flex items-center gap-2 px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/30 transition-all hover:scale-105"
                >
                  <Calendar className="w-5 h-5 text-slate-950" />
                  <span>Book OPD Appointment</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/20 backdrop-blur transition-all"
                >
                  <UserCheck className="w-5 h-5 text-teal-300" />
                  <span>Doctor / Staff Login</span>
                </Link>
              </div>

              {/* Badges / Highlights */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-teal-700/50 max-w-lg mx-auto lg:mx-0">
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-white">1,200+</p>
                  <p className="text-xs text-teal-200 font-medium">Hospital Beds</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-emerald-300">50+</p>
                  <p className="text-xs text-teal-200 font-medium">Super Specialists</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-cyan-300">24x7</p>
                  <p className="text-xs text-teal-200 font-medium">Emergency Care</p>
                </div>
              </div>
            </div>

            {/* Quick Action Card on Right */}
            <div className="lg:col-span-5">
              <div className="bg-white/95 backdrop-blur-md p-6 sm:p-8 rounded-3xl shadow-2xl border border-white/30 text-slate-800">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center text-teal-700">
                    <Stethoscope className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900">Immediate OPD Booking</h3>
                    <p className="text-xs text-slate-500">Quick consultation with Kolhapur specialists</p>
                  </div>
                </div>

                <div className="space-y-4 py-5 text-xs">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-slate-800 block">Zero Waiting in Long Queues</strong>
                      <span className="text-slate-500">Select pre-scheduled 30-minute OPD time slots</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-slate-800 block">Digital Prescriptions & Notes</strong>
                      <span className="text-slate-500">Access official prescriptions with doctor seal anytime</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-slate-800 block">Experienced Faculty & Professors</strong>
                      <span className="text-slate-500">Consult senior MD, MS, DM, and MCh doctors directly</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <Link
                    to="/patient/book"
                    className="block w-full py-3 px-4 text-center font-bold text-sm bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-md shadow-teal-600/20 transition-colors"
                  >
                    Select Doctor & Schedule Visit
                  </Link>
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-amber-900 text-xs">
                    <PhoneCall className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      Emergency Helpline: <strong>0231-2601234</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Clinical Departments Showcase */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-extrabold uppercase tracking-wider text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Center of Excellence
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-3">
            Specialized Medical Departments
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Equipped with state-of-the-art diagnostic labs, modular operation theatres, and dedicated intensive care units.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept) => {
            const IconComponent = deptIcons[dept.code] || Stethoscope;
            return (
              <div
                key={dept.id}
                className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-teal-500/50 hover:shadow-lg hover:shadow-teal-500/5 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-teal-50 group-hover:bg-teal-600 text-teal-700 group-hover:text-white flex items-center justify-center transition-colors mb-4">
                  <IconComponent className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-base text-slate-900 group-hover:text-teal-700 transition-colors">
                  {dept.name}
                </h3>
                <p className="text-xs font-semibold text-teal-600 mt-1">
                  📍 {dept.opd_floor}
                </p>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {dept.description}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {dept.doctor_count} Consultant{dept.doctor_count === 1 ? '' : 's'} Available
                  </span>
                  <Link
                    to={`/patient/book?dept=${dept.id}`}
                    className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                  >
                    Book OPD <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Doctors Section */}
      <section className="py-16 bg-slate-100/70 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-teal-600 bg-white px-3 py-1 rounded-full border border-slate-200">
                Senior Medical Faculty
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-3">
                Renowned Specialists at Kolhapur
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Consult with our accomplished professors, clinicians, and surgeons.
              </p>
            </div>
            <Link
              to="/patient/book"
              className="mt-4 md:mt-0 inline-flex items-center gap-1.5 text-sm font-bold text-teal-700 hover:text-teal-800"
            >
              View Full Doctor Directory <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.slice(0, 6).map((doc) => (
              <div key={doc.doctor_id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-base text-slate-900">{doc.name}</h3>
                      <p className="text-xs font-semibold text-teal-600">{doc.specialization}</p>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full font-bold text-xs">
                      ₹{doc.consultation_fee}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 font-medium mt-1">
                    {doc.qualification} • {doc.experience_years} Years Exp.
                  </p>

                  <div className="mt-3 p-3 bg-slate-50 rounded-xl text-xs space-y-1 text-slate-600 border border-slate-100">
                    <p><strong>Department:</strong> {doc.department_name}</p>
                    <p><strong>OPD Clinic:</strong> {doc.room_number || 'Main OPD Block'}</p>
                    <p><strong>Timings:</strong> {doc.available_time_start} - {doc.available_time_end}</p>
                  </div>

                  <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                    {doc.bio}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <Link
                    to={`/patient/book?doctor=${doc.doctor_id}`}
                    className="block w-full py-2.5 text-center text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-sm transition-colors"
                  >
                    Schedule Appointment
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hospital Campus & Locality Banner */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-teal-900 to-slate-900 text-white p-8 sm:p-12 shadow-xl relative overflow-hidden">
            <div className="max-w-2xl relative z-10 space-y-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                Centrally Located in Kolhapur
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Easy Accessibility from Across Kolhapur & Western Maharashtra
              </h2>
              <p className="text-sm text-teal-100 leading-relaxed">
                Located at Kadamwadi, just minutes away from Central Bus Stand (CBS Kolhapur), Kolhapur Railway Station, and Pune-Bengaluru NH4 Highway.
              </p>
              <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-teal-200">
                <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  Kadamwadi, Kolhapur - 416003
                </span>
                <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  Ambulance Dispatch: 24 Hours
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-300 text-xs py-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <Building2 className="w-6 h-6 text-teal-400" />
              <span className="font-extrabold text-white text-base">
                D. Y. PATIL HOSPITAL & RESEARCH CENTRE
              </span>
            </div>
            <p className="text-slate-400 text-xs max-w-md leading-relaxed">
              D. Y. Patil Education Society Deemed-to-be University. A premier healthcare, medical education, and clinical research institution serving Kolhapur, Sangli, Satara, and North Karnataka.
            </p>
            <p className="text-[11px] text-slate-500">
              © 2026 D. Y. Patil Hospital Kolhapur. Final Year Academic Project.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm mb-3">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/patient/book" className="hover:text-teal-400">Book OPD Appointment</Link></li>
              <li><Link to="/login" className="hover:text-teal-400">Doctor Portal Login</Link></li>
              <li><Link to="/login" className="hover:text-teal-400">Administrative Dashboard</Link></li>
              <li><Link to="/register" className="hover:text-teal-400">New Patient Registration</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white text-sm mb-3">Emergency & Contact</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>Emergency: <strong className="text-white">0231-2601234</strong></li>
              <li>OPD Helpdesk: 0231-6612345</li>
              <li>Email: opd@dypatil.edu</li>
              <li>Address: Kadamwadi, Kolhapur, Maharashtra 416003</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
