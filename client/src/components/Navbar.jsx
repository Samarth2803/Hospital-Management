import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  PhoneCall, 
  Calendar, 
  User, 
  LogOut, 
  LayoutDashboard, 
  Stethoscope, 
  Users, 
  ClipboardList 
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'doctor') return '/doctor';
    if (user.role === 'patient') return '/patient';
    return '/';
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return <span className="bg-purple-100 text-purple-800 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase">Admin Portal</span>;
      case 'doctor':
        return <span className="bg-teal-100 text-teal-800 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase">Doctor OPD</span>;
      case 'patient':
        return <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase">Patient Portal</span>;
      default:
        return null;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      {/* Top emergency announcement bar */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500 text-white text-[10px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded">
              Kolhapur
            </span>
            <span>D. Y. Patil Medical College, Hospital & Research Centre, Kadamwadi</span>
          </div>
          <div className="flex items-center gap-4 text-emerald-200 font-medium">
            <span className="flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
              24x7 Casualty & Emergency: <strong className="text-white">0231-2601234</strong>
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-300">OPD: 9:00 AM - 5:00 PM</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-700 flex items-center justify-center text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight leading-tight">
                  D. Y. PATIL HOSPITAL
                </span>
              </div>
              <p className="text-[11px] font-semibold text-teal-700 uppercase tracking-wider">
                Research Centre • Kolhapur
              </p>
            </div>
          </Link>

          {/* Nav Links based on state */}
          <div className="flex items-center gap-3 sm:gap-4">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-teal-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-teal-600" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>

                {user?.role === 'patient' && (
                  <>
                    <Link
                      to="/patient/book"
                      className="flex items-center gap-1.5 text-sm font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 px-3 py-2 rounded-lg transition-colors border border-teal-200"
                    >
                      <Calendar className="w-4 h-4 text-teal-600" />
                      <span className="hidden sm:inline">Book Visit</span>
                    </Link>
                    <Link
                      to="/patient/appointments"
                      className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-teal-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <ClipboardList className="w-4 h-4 text-teal-600" />
                      <span className="hidden md:inline">My Appointments</span>
                    </Link>
                  </>
                )}

                {user?.role === 'doctor' && (
                  <Link
                    to="/doctor/appointments"
                    className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-teal-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <ClipboardList className="w-4 h-4 text-teal-600" />
                    <span className="hidden sm:inline">My Schedule</span>
                  </Link>
                )}

                {user?.role === 'admin' && (
                  <>
                    <Link
                      to="/admin/doctors"
                      className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-teal-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Stethoscope className="w-4 h-4 text-teal-600" />
                      <span className="hidden md:inline">Doctors</span>
                    </Link>
                    <Link
                      to="/admin/appointments"
                      className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-teal-700 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <ClipboardList className="w-4 h-4 text-teal-600" />
                      <span className="hidden md:inline">Appointments</span>
                    </Link>
                  </>
                )}

                {/* User menu pill */}
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[140px]">{user?.name}</p>
                    <div className="mt-0.5">{getRoleBadge(user?.role)}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Sign Out"
                    className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 sm:gap-3">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 hover:text-teal-700 px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 px-4 py-2 rounded-lg shadow-sm shadow-teal-500/20 transition-colors"
                >
                  Register Patient
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
