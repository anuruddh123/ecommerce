import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Zap, ArrowRight, Sparkles, Shield } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useStore from '../../store/useStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, authLoading } = useStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [isPressed, setIsPressed] = useState({ email: false, password: false });

  const from = location.state?.from || '/';

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 👋');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div 
      className="min-h-screen relative overflow-hidden flex items-center justify-center px-4 py-16"
      style={{
        background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
      }}
    >
      {/* Realistic Lighting Effects */}
      <div className="absolute inset-0">
        {/* Ambient light from top */}
        <div 
          className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-96"
          style={{
            background: 'radial-gradient(ellipse at center top, rgba(99, 102, 241, 0.15), transparent 70%)',
          }}
        />
        {/* Directional light */}
        <div 
          className="absolute top-0 right-0 w-96 h-96"
          style={{
            background: 'radial-gradient(circle at top right, rgba(139, 92, 246, 0.1), transparent 60%)',
          }}
        />
      </div>

      {/* Texture Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.4'/%3E%3C/svg%3E")`,
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo Section */}
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="text-center mb-10"
        >
          <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
            {/* 3D Logo Badge */}
            <motion.div 
              whileHover={{ rotateY: 180 }}
              transition={{ duration: 0.6 }}
              className="relative"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div 
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-700 flex items-center justify-center relative"
                style={{
                  boxShadow: `
                    0 1px 0 rgba(255, 255, 255, 0.3) inset,
                    0 -1px 0 rgba(0, 0, 0, 0.3) inset,
                    0 8px 16px -4px rgba(99, 102, 241, 0.4),
                    0 4px 8px -2px rgba(0, 0, 0, 0.3),
                    0 0 0 1px rgba(99, 102, 241, 0.2)
                  `,
                }}
              >
                {/* Top bevel */}
                <div 
                  className="absolute inset-x-0 top-0 h-3 rounded-t-2xl"
                  style={{
                    background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 100%)',
                  }}
                />
                {/* Bottom bevel */}
                <div 
                  className="absolute inset-x-0 bottom-0 h-3 rounded-b-2xl"
                  style={{
                    background: 'linear-gradient(0deg, rgba(0, 0, 0, 0.3) 0%, transparent 100%)',
                  }}
                />
                <Zap size={26} className="text-white relative z-10 drop-shadow-lg" />
              </div>
            </motion.div>

            <div>
              <span 
                className="text-3xl font-black tracking-tight"
                style={{
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 2px 4px rgba(99, 102, 241, 0.3))',
                }}
              >
                ShopVista
              </span>
            </div>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1 
              className="text-4xl font-black text-white mb-2"
              style={{
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.3), 0 0 1px rgba(255, 255, 255, 0.1)',
              }}
            >
              Welcome Back
            </h1>
            <p 
              className="text-slate-400 font-medium"
              style={{
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
              }}
            >
              Sign in to your account
            </p>
          </motion.div>
        </motion.div>

        {/* Main Card - Realistic 3D Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          {/* Card Shadow Layer */}
          <div 
            className="absolute inset-0 rounded-3xl"
            style={{
              transform: 'translateY(8px)',
              background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.1))',
              filter: 'blur(16px)',
            }}
          />

          {/* Main Card Body */}
          <div 
            className="relative rounded-3xl overflow-hidden"
            style={{
              background: 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)',
              boxShadow: `
                0 1px 0 rgba(255, 255, 255, 0.1) inset,
                0 -1px 0 rgba(0, 0, 0, 0.5) inset,
                0 20px 40px -12px rgba(0, 0, 0, 0.5),
                0 0 0 1px rgba(255, 255, 255, 0.05)
              `,
            }}
          >
            {/* Card Border Highlight */}
            <div 
              className="absolute inset-0 rounded-3xl pointer-events-none"
              style={{
                background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, transparent 50%, rgba(0, 0, 0, 0.2) 100%)',
              }}
            />

            {/* Inner Content */}
            <div className="relative p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Field */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <label 
                    className="block text-sm text-slate-300 mb-2 font-bold tracking-wide"
                    style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
                  >
                    EMAIL OR MOBILE NUMBER
                  </label>
                  
                  <div className="relative">
                    {/* Icon Container */}
                    <div 
                      className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center rounded-lg"
                      style={{
                        background: 'linear-gradient(145deg, rgba(99, 102, 241, 0.2), rgba(99, 102, 241, 0.1))',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
                      }}
                    >
                      <Mail size={16} className="text-indigo-400" />
                    </div>

                    {/* Input Field */}
                    <input
                      type="text"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      onFocus={() => setIsPressed({ ...isPressed, email: true })}
                      onBlur={() => setIsPressed({ ...isPressed, email: false })}
                      placeholder="email@example.com or 9876543210"
                      className={`w-full pl-16 pr-4 py-4 rounded-xl text-white text-sm font-medium placeholder:text-slate-500 focus:outline-none transition-all ${
                        errors.email ? 'border-red-500/50' : ''
                      }`}
                      style={{
                        background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.8), rgba(30, 41, 59, 0.6))',
                        boxShadow: isPressed.email
                          ? `
                              inset 0 4px 8px rgba(0, 0, 0, 0.4),
                              inset 0 -1px 0 rgba(255, 255, 255, 0.05),
                              0 0 0 2px rgba(99, 102, 241, 0.4),
                              0 0 20px rgba(99, 102, 241, 0.2)
                            `
                          : `
                              inset 0 2px 6px rgba(0, 0, 0, 0.3),
                              inset 0 -1px 0 rgba(255, 255, 255, 0.1),
                              0 1px 2px rgba(0, 0, 0, 0.2)
                            `,
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    />
                  </div>

                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-xs mt-2 flex items-center gap-2 font-semibold"
                      style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
                    >
                      <span className="w-1.5 h-1.5 bg-red-400 rounded-full shadow-lg shadow-red-400/50" />
                      {errors.email}
                    </motion.p>
                  )}
                </motion.div>

                {/* Password Field */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <label 
                    className="block text-sm text-slate-300 mb-2 font-bold tracking-wide"
                    style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
                  >
                    PASSWORD
                  </label>
                  
                  <div className="relative">
                    {/* Icon Container */}
                    <div 
                      className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center rounded-lg"
                      style={{
                        background: 'linear-gradient(145deg, rgba(147, 51, 234, 0.2), rgba(147, 51, 234, 0.1))',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
                      }}
                    >
                      <Lock size={16} className="text-purple-400" />
                    </div>

                    {/* Input Field */}
                    <input
                      type="password"
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                      onFocus={() => setIsPressed({ ...isPressed, password: true })}
                      onBlur={() => setIsPressed({ ...isPressed, password: false })}
                      placeholder="••••••••"
                      className={`w-full pl-16 pr-4 py-4 rounded-xl text-white text-sm font-medium placeholder:text-slate-500 focus:outline-none transition-all ${
                        errors.password ? 'border-red-500/50' : ''
                      }`}
                      style={{
                        background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.8), rgba(30, 41, 59, 0.6))',
                        boxShadow: isPressed.password
                          ? `
                              inset 0 4px 8px rgba(0, 0, 0, 0.4),
                              inset 0 -1px 0 rgba(255, 255, 255, 0.05),
                              0 0 0 2px rgba(147, 51, 234, 0.4),
                              0 0 20px rgba(147, 51, 234, 0.2)
                            `
                          : `
                              inset 0 2px 6px rgba(0, 0, 0, 0.3),
                              inset 0 -1px 0 rgba(255, 255, 255, 0.1),
                              0 1px 2px rgba(0, 0, 0, 0.2)
                            `,
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    />
                  </div>

                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-xs mt-2 flex items-center gap-2 font-semibold"
                      style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
                    >
                      <span className="w-1.5 h-1.5 bg-red-400 rounded-full shadow-lg shadow-red-400/50" />
                      {errors.password}
                    </motion.p>
                  )}
                </motion.div>

                {/* Remember & Forgot */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="flex items-center justify-between text-sm"
                >
                  <label className="flex items-center gap-3 text-slate-400 cursor-pointer group">
                    <div className="relative">
                      <input type="checkbox" className="peer sr-only" />
                      <div 
                        className="w-5 h-5 rounded-lg transition-all peer-checked:bg-gradient-to-br peer-checked:from-indigo-500 peer-checked:to-indigo-600"
                        style={{
                          background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.8), rgba(30, 41, 59, 0.6))',
                          boxShadow: `
                            inset 0 2px 4px rgba(0, 0, 0, 0.3),
                            0 1px 2px rgba(0, 0, 0, 0.2)
                          `,
                          border: '1px solid rgba(255, 255, 255, 0.05)',
                        }}
                      >
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          <svg className="w-3 h-3 text-white hidden peer-checked:block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </motion.div>
                      </div>
                    </div>
                    <span 
                      className="font-medium group-hover:text-slate-300 transition-colors"
                      style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
                    >
                      Remember me
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => navigate('/auth/forgot-password')}
                    className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors relative cursor-pointer text-xs sm:text-sm"
                    style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
                  >
                    Forgot password?
                  </button>
                </motion.div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={authLoading}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 }}
                  whileHover={{ y: -3 }}
                  whileTap={{ y: 0 }}
                  className="w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group mt-8 text-base"
                  style={{
                    background: 'linear-gradient(145deg, #6366f1, #4f46e5)',
                    boxShadow: authLoading
                      ? `
                          inset 0 2px 6px rgba(0, 0, 0, 0.3),
                          0 1px 2px rgba(0, 0, 0, 0.2)
                        `
                      : `
                          0 2px 0 rgba(255, 255, 255, 0.2) inset,
                          0 -2px 0 rgba(0, 0, 0, 0.3) inset,
                          0 8px 16px rgba(99, 102, 241, 0.4),
                          0 4px 8px rgba(0, 0, 0, 0.3)
                        `,
                    textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                  }}
                >
                  {/* Glossy overlay */}
                  <div 
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{
                      background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, transparent 50%, rgba(0, 0, 0, 0.1) 100%)',
                    }}
                  />

                  {authLoading ? (
                    <>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-3 border-white border-t-transparent rounded-full"
                      />
                      <span className="relative z-10 text-white">SIGNING IN...</span>
                    </>
                  ) : (
                    <>
                      <Shield size={20} className="text-white relative z-10" />
                      <span className="relative z-10 text-white">SIGN IN SECURELY</span>
                      <ArrowRight size={20} className="text-white relative z-10 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </motion.button>
              </form>

              {/* Register Link */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="text-center text-slate-400 text-sm mt-8 font-medium"
                style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
              >
                Don't have an account?{' '}
                <Link 
                  to="/auth/register" 
                  className="text-indigo-400 hover:text-indigo-300 font-bold transition-colors relative inline-block"
                  style={{ textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)' }}
                >
                  Create Account
                  <motion.span
                    className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-400"
                    initial={{ scaleX: 0 }}
                    whileHover={{ scaleX: 1 }}
                    style={{
                      boxShadow: '0 0 8px rgba(99, 102, 241, 0.6)',
                    }}
                  />
                </Link>
              </motion.p>
            </div>
          </div>
        </motion.div>

        {/* Bottom Indicator Lights */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.1 }}
          className="mt-10 flex justify-center gap-3"
        >
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                opacity: [0.4, 1, 0.4],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.3,
              }}
              className="w-2.5 h-2.5 rounded-full"
              style={{
                background: 'radial-gradient(circle, #6366f1, #4f46e5)',
                boxShadow: `
                  0 0 12px rgba(99, 102, 241, 0.8),
                  inset 0 1px 1px rgba(255, 255, 255, 0.3),
                  inset 0 -1px 1px rgba(0, 0, 0, 0.3)
                `,
              }}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}