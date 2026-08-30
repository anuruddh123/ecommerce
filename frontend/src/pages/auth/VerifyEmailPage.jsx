import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, ArrowRight, Sparkles, Mail, RefreshCw, ShoppingBag } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../../store/useStore';
import api from '../../services/api';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || searchParams.get('t') || '';

  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [countdown, setCountdown] = useState(3);
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setErrorMessage('No verification token provided. Please check the link in your email.');
      return;
    }

    const verify = async () => {
      try {
        const res = await api.get(`/auth/verify-email?token=${encodeURIComponent(token.trim())}`);
        if (res.data?.success) {
          setVerified(true);
          const { user, token: jwtToken } = res.data.data;
          if (jwtToken) {
            localStorage.setItem('token', jwtToken);
            useStore.setState({ currentUser: user, isAuthenticated: true });
          }
          toast.success('Email verified successfully! Welcome to ShopVista 🎉');
        } else {
          setErrorMessage(res.data?.message || 'Verification failed. Link may have expired.');
        }
      } catch (err) {
        setErrorMessage(err.response?.data?.message || err.message || 'Verification link is invalid or has expired.');
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [token]);

  // Auto-redirect to home on successful verification
  useEffect(() => {
    if (!verified) return;
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [verified, navigate]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!resendEmail.trim()) {
      toast.error('Please enter your registered email address');
      return;
    }

    setResending(true);
    try {
      const res = await api.post('/auth/resend-verification', { email: resendEmail.trim() });
      if (res.data?.success) {
        toast.success(res.data.message || 'New verification link sent to your email!');
        setResendEmail('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to resend link.');
    } finally {
      setResending(false);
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
              <Sparkles size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text-primary">ShopVista</span>
          </Link>
          <h1 className="text-2xl font-bold text-white">Email Verification</h1>
        </div>

        <div className="clay p-8 rounded-2xl">
          {loading ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-12 h-12 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-slate-300 text-sm font-medium">Verifying your email address...</p>
            </div>
          ) : verified ? (
            <div className="space-y-6 text-center py-3">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-400 shadow-xl shadow-emerald-500/20">
                <CheckCircle2 size={38} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-white">Email Verified Successfully! 🎉</h2>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  Your ShopVista account is now active and ready.
                </p>
                <p className="text-[11px] text-indigo-400 mt-2">
                  Opening your store in <strong>{countdown}s</strong>...
                </p>
              </div>

              <button
                onClick={() => navigate('/')}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all cursor-pointer text-sm"
              >
                <ShoppingBag size={16} />
                <span>Start Shopping Now</span>
                <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="space-y-5 text-center py-2">
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400">
                <AlertTriangle size={32} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white">Verification Failed</h2>
                <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                  {errorMessage}
                </p>
              </div>

              {/* Resend Form */}
              <form onSubmit={handleResend} className="space-y-3 pt-2 text-left">
                <label className="block text-xs font-semibold text-slate-300">
                  Resend Verification Link:
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    value={resendEmail}
                    onChange={e => setResendEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    required
                    className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-xs placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
                <button
                  type="submit"
                  disabled={resending}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw size={14} className={resending ? 'animate-spin' : ''} />
                  <span>{resending ? 'Sending...' : 'Send New Verification Link'}</span>
                </button>
              </form>

              <div className="pt-3 border-t border-white/10">
                <Link to="/auth/login" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">
                  Return to Sign In
                </Link>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

