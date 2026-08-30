import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, KeyRound, ExternalLink, ShieldCheck, Inbox } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetLink, setResetLink] = useState('');
  const [token, setToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      toast.error('Please enter your registered email address');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', {
        email: cleanEmail,
      });

      if (res.data?.success) {
        setSent(true);
        if (res.data?.resetLink) {
          setResetLink(res.data.resetLink);
        }
        if (res.data?.token) {
          setToken(res.data.token);
        }
        toast.success(res.data?.message || 'Password reset link sent to your email!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Could not send reset link. Please try again.');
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
            <KeyRound size={28} />
          </div>
          <h1 className="text-2xl font-bold text-white">Forgot Password?</h1>
          <p className="text-slate-400 text-sm mt-1">
            Enter your email and we'll send you a secure link to reset your password.
          </p>
        </div>

        <div className="clay p-8 rounded-2xl">
          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Registered Email Address
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 cursor-pointer text-sm"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Sending Reset Link...</span>
                  </>
                ) : (
                  <>
                    <span>Send Password Reset Link</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-5 text-center">
              <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-slate-200">
                <CheckCircle2 size={42} className="mx-auto mb-2.5 text-emerald-400" />
                <h3 className="font-bold text-white text-base">Reset Link Sent Successfully!</h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  We've sent an email to <strong className="text-white">{email}</strong> with your direct password reset link.
                </p>
                <div className="mt-3 p-2.5 bg-white/5 rounded-lg text-[11px] text-slate-400">
                  💡 <em>Note: If you don't see it in Primary inbox, please check your <strong>Spam</strong> or <strong>Promotions</strong> folder.</em>
                </div>
              </div>

              {/* Direct Open Link Buttons */}
              <div className="space-y-2.5">
                {token && (
                  <button
                    onClick={() => navigate(`/auth/reset-password?token=${token}`)}
                    className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all cursor-pointer text-sm"
                  >
                    <span>Open Reset Password Page Directly</span>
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

              <button
                type="button"
                onClick={() => setSent(false)}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors pt-2 block mx-auto"
              >
                Didn't receive the email? Try another email
              </button>
            </div>
          )}

          <div className="mt-6 text-center border-t border-white/10 pt-4">
            <Link to="/auth/login" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
              <ArrowLeft size={14} />
              Back to Sign In
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
