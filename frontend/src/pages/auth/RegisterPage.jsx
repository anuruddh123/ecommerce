import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, Phone, Zap, ArrowRight, CheckCircle2, ShieldCheck, Inbox, ArrowLeft, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { isValidEmail, isValidPhone } from '../../utils/helpers';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [verifyToken, setVerifyToken] = useState('');

  const validate = () => {
    const errs = {};
    const trimmedName = form.name.trim();

    if (!trimmedName || trimmedName.length < 2) {
      errs.name = 'Full name must be at least 2 characters';
    } else if (trimmedName.length > 20) {
      errs.name = 'Username / Name must not exceed 20 characters';
    }

    if (!form.email || !isValidEmail(form.email)) {
      errs.email = 'Please enter a valid email address';
    }

    if (form.phone) {
      const cleanPhone = form.phone.replace(/\D/g, '').slice(-10);
      if (cleanPhone.length !== 10) {
        errs.phone = 'Please enter a valid 10-digit phone number';
      }
    }

    if (!form.password || form.password.length < 6) {
      errs.password = 'Password must be at least 6 characters long';
    }

    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone ? form.phone.replace(/\D/g, '').slice(-10) : '',
      });

      if (res.data?.success) {
        setRegistered(true);
        if (res.data?.token) {
          setVerifyToken(res.data.token);
        }
        toast.success(res.data?.message || 'Verification link sent to your email!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Zap size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text-primary">ShopVista</span>
          </Link>
          <h1 className="text-2xl font-bold text-white">
            {registered ? 'Verify Your Email' : 'Create Account'}
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            {registered
              ? `We sent an activation link to ${form.email}`
              : 'Join ShopVista for exclusive deals and instant checkout'}
          </p>
        </div>

        <div className="clay p-8 rounded-2xl">
          {!registered ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name / Username */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Full Name / Username
                  </label>
                  <span className={`text-[11px] ${form.name.length > 20 ? 'text-red-400 font-bold' : 'text-slate-500'}`}>
                    {form.name.length}/20 max
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    maxLength={20}
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    required
                    className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${errors.name ? 'border-red-500/50' : 'border-white/10'}`}
                  />
                </div>
                {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="name@example.com"
                    required
                    className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${errors.email ? 'border-red-500/50' : 'border-white/10'}`}
                  />
                </div>
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
              </div>

              {/* Phone (Optional) */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Phone size={16} />
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                    placeholder="9876543210"
                    className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${errors.phone ? 'border-red-500/50' : 'border-white/10'}`}
                  />
                </div>
                {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock size={16} />
                  </span>
                  <input
                    type="password"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    placeholder="At least 6 characters"
                    required
                    className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${errors.password ? 'border-red-500/50' : 'border-white/10'}`}
                  />
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock size={16} />
                  </span>
                  <input
                    type="password"
                    value={form.confirmPassword}
                    onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                    placeholder="Repeat your password"
                    required
                    className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${errors.confirmPassword ? 'border-red-500/50' : 'border-white/10'}`}
                  />
                </div>
                {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 cursor-pointer text-sm mt-6"
              >
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating Account...</>
                ) : (
                  <>Create Account & Send Verification <ArrowRight size={16} /></>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-5 text-center py-2">
              <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-slate-200">
                <CheckCircle2 size={42} className="mx-auto mb-2.5 text-emerald-400" />
                <h3 className="font-bold text-white text-base">Account Created! Check Your Email</h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  We've sent a verification link to <strong className="text-white">{form.email}</strong>. Click the link in your email to activate your account and start shopping!
                </p>
                <div className="mt-3 p-2 bg-white/5 rounded-lg text-[11px] text-slate-400">
                  💡 <em>Note: If you don't see the email, please check your <strong>Spam</strong> or <strong>Promotions</strong> folder.</em>
                </div>
              </div>

              {/* Direct Activation Options */}
              <div className="space-y-2.5">
                {verifyToken && (
                  <button
                    onClick={() => navigate(`/auth/verify-email?token=${verifyToken}`)}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all cursor-pointer text-sm"
                  >
                    <ShieldCheck size={16} />
                    <span>Verify & Activate Account Directly</span>
                    <ArrowRight size={16} />
                  </button>
                )}

                <a
                  href="https://mail.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors border border-white/10"
                >
                  <Inbox size={14} /> Open Gmail Inbox
                </a>
              </div>

              <div className="pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setRegistered(false)}
                  className="text-xs text-slate-400 hover:text-white transition-colors"
                >
                  Need to change your email? Back to Form
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 text-center text-sm text-slate-400 border-t border-white/10 pt-4">
            Already have an account?{' '}
            <Link to="/auth/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
