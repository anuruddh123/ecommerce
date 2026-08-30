import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, CheckCircle2, ArrowRight, Shield, AlertTriangle, Wand2, Sparkles, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get('token') || searchParams.get('t') || '';
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validatingToken, setValidatingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(4);

  // Validate token on component load
  useEffect(() => {
    if (!token) {
      setValidatingToken(false);
      setTokenValid(false);
      return;
    }

    const checkToken = async () => {
      try {
        const res = await api.get(`/auth/verify-reset-token?token=${encodeURIComponent(token.trim())}`);
        if (res.data?.success) {
          setTokenValid(true);
          setUserEmail(res.data.email || '');
          setUserName(res.data.name || '');
        } else {
          setTokenValid(false);
        }
      } catch (err) {
        setTokenValid(false);
      } finally {
        setValidatingToken(false);
      }
    };

    checkToken();
  }, [token]);

  // Countdown timer on success to auto-redirect to login
  useEffect(() => {
    if (!success) return;
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/auth/login');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [success, navigate]);

  // 1-Click Strong Password Generator
  const generateStrongPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
    let generated = '';
    for (let i = 0; i < 10; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(generated);
    setConfirmPassword(generated);
    setShowPassword(true);
    toast.success('Strong password generated! Both fields filled.');
  };

  const getPasswordStrength = () => {
    if (!newPassword) return { score: 0, label: '', color: '' };
    if (newPassword.length < 6) return { score: 1, label: 'Too short (min 6)', color: 'text-red-400 bg-red-500/20' };
    if (newPassword.length < 8) return { score: 2, label: 'Weak', color: 'text-amber-400 bg-amber-500/20' };
    const hasNum = /\d/.test(newPassword);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
    if (hasNum && hasSpecial) return { score: 4, label: 'Very Strong', color: 'text-emerald-400 bg-emerald-500/20' };
    return { score: 3, label: 'Good', color: 'text-indigo-400 bg-indigo-500/20' };
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error('Invalid or missing password reset link');
      return;
    }

    if (!newPassword || !confirmPassword) {
      toast.error('Please enter and confirm your new password');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        token: token.trim(),
        newPassword,
      });

      if (res.data?.success) {
        setSuccess(true);
        toast.success(res.data?.message || 'Password updated successfully! 🎉');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update password. Link may have expired.');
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
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white mx-auto mb-4 shadow-xl shadow-indigo-500/25">
            <Shield size={28} />
          </div>
          <h1 className="text-2xl font-bold text-white">Choose New Password</h1>
          <p className="text-slate-400 text-sm mt-1">
            {userName ? `Hello ${userName}, set your new password` : 'Create a secure new password for your ShopVista account'}
          </p>
        </div>

        <div className="clay p-8 rounded-2xl">
          {validatingToken ? (
            <div className="text-center py-8 space-y-3">
              <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-slate-400 text-xs font-medium">Verifying reset link security...</p>
            </div>
          ) : !tokenValid ? (
            <div className="text-center space-y-5 py-2">
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400">
                <AlertTriangle size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Reset Link Invalid or Expired</h3>
                <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                  This password reset link is invalid, expired, or has already been used. Please request a fresh reset link to continue.
                </p>
              </div>
              <div className="pt-2 space-y-2.5">
                <Link
                  to="/auth/forgot-password"
                  className="inline-flex items-center justify-center gap-2 w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-500/25"
                >
                  Request New Reset Link
                </Link>
                <Link
                  to="/auth/login"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  Return to Sign In
                </Link>
              </div>
            </div>
          ) : !success ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Account Info Pill */}
              {userEmail && (
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-xs flex items-center justify-between">
                  <span className="text-slate-400">Account:</span>
                  <span className="text-white font-mono font-medium">{userEmail}</span>
                </div>
              )}

              {/* 1-Click Generate Strong Password Button */}
              <div className="flex justify-between items-center pt-1">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  New Password
                </label>
                <button
                  type="button"
                  onClick={generateStrongPassword}
                  className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold transition-colors cursor-pointer bg-indigo-500/10 hover:bg-indigo-500/20 px-2 py-1 rounded-lg border border-indigo-500/20"
                >
                  <Wand2 size={12} />
                  Suggest Strong Password
                </button>
              </div>

              {/* New Password Input */}
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                  autoFocus
                  className="w-full pl-10 pr-11 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Strength Indicator */}
              {newPassword && (
                <div className="flex items-center justify-between text-[11px] px-1">
                  <span className="text-slate-400">Strength:</span>
                  <span className={`px-2 py-0.5 rounded font-semibold ${strength.color}`}>
                    {strength.label}
                  </span>
                </div>
              )}

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Confirm New Password
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 cursor-pointer text-sm mt-6"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <span>Set New Password & Continue</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-400 shadow-lg shadow-emerald-500/20">
                <CheckCircle2 size={36} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Password Updated! 🎉</h3>
                <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                  Your new password is now active. You can sign in to your ShopVista account immediately.
                </p>
                <p className="text-[11px] text-indigo-400 mt-2">
                  Auto-redirecting to Sign In in <strong>{countdown}s</strong>...
                </p>
              </div>

              <button
                onClick={() => navigate('/auth/login')}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all cursor-pointer text-sm"
              >
                <span>Go to Sign In Now</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
