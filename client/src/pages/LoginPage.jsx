import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  Lock, 
  Mail, 
  AlertCircle, 
  Shield, 
  Stethoscope, 
  User, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      redirectUser(user.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoClick = async (role, specificEmail) => {
    setError('');
    setLoading(true);
    try {
      const user = await demoLogin(role, specificEmail);
      redirectUser(user.role);
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  const redirectUser = (role) => {
    if (role === 'admin') navigate('/admin');
    else if (role === 'doctor') navigate('/doctor');
    else if (role === 'patient') navigate('/patient');
    else navigate('/');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-100">
      <div className="max-w-md w-full space-y-8">
        
        {/* Header Branding */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/30 mb-3">
            <Building2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Sign In to Hospital Portal
          </h2>
          <p className="text-xs text-slate-600 mt-1 font-medium">
            D. Y. Patil Medical College & Hospital, Kadamwadi, Kolhapur
          </p>
        </div>

        {/* 1-Click Quick Demo Login Box */}
        <div className="bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 text-white p-5 rounded-2xl shadow-xl border border-teal-700/50">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-emerald-300">
              1-Click Demo Login (Viva / Presentation)
            </h3>
          </div>
          <p className="text-[11px] text-teal-100 mb-3 leading-relaxed">
            Click any button below to instantly sign in with pre-seeded Kolhapur hospital accounts:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleDemoClick('admin')}
              disabled={loading}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all hover:scale-[1.02]"
            >
              <Shield className="w-4 h-4 text-purple-300 shrink-0" />
              <div>
                <strong className="block text-white">Hospital Admin</strong>
                <span className="text-[10px] text-teal-200">Full control & stats</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleDemoClick('patient')}
              disabled={loading}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all hover:scale-[1.02]"
            >
              <User className="w-4 h-4 text-blue-300 shrink-0" />
              <div>
                <strong className="block text-white">Sachin Kadam</strong>
                <span className="text-[10px] text-teal-200">Patient (Rajarampuri)</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleDemoClick('doctor', 'dr.patil@hospital.com')}
              disabled={loading}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all hover:scale-[1.02]"
            >
              <Stethoscope className="w-4 h-4 text-emerald-300 shrink-0" />
              <div>
                <strong className="block text-white">Dr. R. V. Patil</strong>
                <span className="text-[10px] text-teal-200">Cardiologist (OPD 102)</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleDemoClick('doctor', 'dr.kulkarni@hospital.com')}
              disabled={loading}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all hover:scale-[1.02]"
            >
              <Stethoscope className="w-4 h-4 text-cyan-300 shrink-0" />
              <div>
                <strong className="block text-white">Dr. S. Kulkarni</strong>
                <span className="text-[10px] text-teal-200">Orthopedic (OPD 114)</span>
              </div>
            </button>
          </div>
        </div>

        {/* Standard Email & Password Form */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. admin@hospital.com or your email"
                  className="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              New patient seeking care?{' '}
              <Link to="/register" className="font-bold text-teal-600 hover:text-teal-700">
                Register an OPD Account
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
