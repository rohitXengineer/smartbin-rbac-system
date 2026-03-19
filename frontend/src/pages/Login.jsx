import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiUser, FiArrowRight, FiShield, FiRefreshCw } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:8008';

const Login = () => {
  const { darkMode } = useTheme();
  const { login, loginAsAdmin } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'user',
    adminSecretKey: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = isLogin 
        ? `${API_URL}/api/auth/login` 
        : `${API_URL}/api/auth/signup`;

      const payload = isLogin 
        ? { email: formData.email, password: formData.password }
        : { 
            email: formData.email, 
            password: formData.password, 
            name: formData.name,
            role: formData.role,
            admin_secret_key: formData.role === 'admin' ? formData.adminSecretKey : null
          };

      const response = await axios.post(endpoint, payload);
      
      if (response.data.success) {
        const { access_token, refresh_token } = response.data.data.tokens;
        const user = response.data.data.user;
        localStorage.setItem('accessToken', access_token);
        localStorage.setItem('refreshToken', refresh_token);
        localStorage.setItem('user', JSON.stringify(user));
        login(user, access_token);
        
        // Role-based redirect
        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      const errorMessage = err.response?.data?.detail?.message || 
                          err.response?.data?.message || 
                          'An error occurred. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = () => {
    loginAsAdmin();
    navigate('/admin');
  };

  return (
    <div className="min-h-screen flex items-center justify-center section-padding pt-24" style={{ 
      background: darkMode 
        ? 'linear-gradient(135deg, #0a0f0d 0%, #111916 50%, #0d1412 100%)' 
        : 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%)'
    }}>
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360]
          }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'linear-gradient(135deg, #22c55e, #14b8a6)' }}
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            rotate: [360, 180, 0]
          }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-6"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-eco-green-400 to-eco-green-600 mb-4 shadow-lg shadow-eco-green-500/30">
            <FiRefreshCw className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: darkMode ? '#fff' : '#111' }}>
            {isLogin ? 'Welcome Back' : 'Join SmartBin AI'}
          </h1>
          <p className="mt-2 text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
            {isLogin 
              ? 'Sign in to access your smart waste management' 
              : 'Start your journey to smarter waste management'}
          </p>
        </motion.div>

        {/* Form Card */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="rounded-3xl p-8"
          style={{ 
            background: darkMode 
              ? 'rgba(17, 25, 22, 0.9)' 
              : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.05)'}`,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name (only for signup) */}
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                  Full Name
                </label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required={!isLogin}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border outline-none focus:ring-2 focus:ring-eco-green-500/50 transition-all"
                    style={{ 
                      background: darkMode ? '#1a2922' : '#f9fafb',
                      borderColor: darkMode ? '#243a31' : '#e5e7eb',
                      color: darkMode ? '#fff' : '#111'
                    }}
                    placeholder="John Doe"
                  />
                </div>
              </motion.div>
            )}

            {/* Role Selection (Signup only) */}
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                  Select Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${
                      formData.role === 'user' 
                        ? 'border-emerald-500 bg-emerald-500/10' 
                        : 'border-gray-600 hover:border-emerald-500/50'
                    }`}
                    style={{ borderColor: formData.role === 'user' ? '#22c55e' : (darkMode ? '#243a31' : '#e5e7eb') }}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="user"
                      checked={formData.role === 'user'}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className={formData.role === 'user' ? 'text-emerald-400' : (darkMode ? '#9ca3af' : '#6b7280')}>👤 User</span>
                  </label>
                  <label
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${
                      formData.role === 'admin' 
                        ? 'border-purple-500 bg-purple-500/10' 
                        : 'border-gray-600 hover:border-purple-500/50'
                    }`}
                    style={{ borderColor: formData.role === 'admin' ? '#a855f7' : (darkMode ? '#243a31' : '#e5e7eb') }}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="admin"
                      checked={formData.role === 'admin'}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className={formData.role === 'admin' ? 'text-purple-400' : (darkMode ? '#9ca3af' : '#6b7280')}>👑 Admin</span>
                  </label>
                </div>
              </motion.div>
            )}

            {/* Admin Secret Key (only when admin selected) */}
            {!isLogin && formData.role === 'admin' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                  Admin Secret Key <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <FiShield className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }} />
                  <input
                    type="password"
                    name="adminSecretKey"
                    value={formData.adminSecretKey}
                    onChange={handleChange}
                    required={formData.role === 'admin'}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                    style={{ 
                      background: darkMode ? '#1a2922' : '#f9fafb',
                      borderColor: darkMode ? '#243a31' : '#e5e7eb',
                      color: darkMode ? '#fff' : '#111'
                    }}
                    placeholder="Enter admin secret key"
                  />
                </div>
                <p className="text-xs mt-1" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                  Required to register as admin
                </p>
              </motion.div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border outline-none focus:ring-2 focus:ring-eco-green-500/50 transition-all"
                  style={{ 
                    background: darkMode ? '#1a2922' : '#f9fafb',
                    borderColor: darkMode ? '#243a31' : '#e5e7eb',
                    color: darkMode ? '#fff' : '#111'
                  }}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                Password {!isLogin && '(min 8 characters)'}
              </label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={isLogin ? 1 : 8}
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border outline-none focus:ring-2 focus:ring-eco-green-500/50 transition-all"
                  style={{ 
                    background: darkMode ? '#1a2922' : '#f9fafb',
                    borderColor: darkMode ? '#243a31' : '#e5e7eb',
                    color: darkMode ? '#fff' : '#111'
                  }}
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl text-sm"
                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}
              >
                {error}
              </motion.div>
            )}

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg"
              style={{ 
                background: 'linear-gradient(135deg, #22c55e, #14b8a6)',
                color: '#fff',
                boxShadow: '0 4px 15px rgba(34, 197, 94, 0.4)'
              }}
            >
              {loading ? (
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                />
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <FiArrowRight />
                </>
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }} />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3" style={{ background: darkMode ? '#1a2922' : '#ffffff', color: darkMode ? '#6b7280' : '#9ca3af' }}>
                or
              </span>
            </div>
          </div>

          {/* Demo Admin Login - Redesigned */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.02, boxShadow: '0 8px 25px rgba(139, 92, 246, 0.4)' }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAdminLogin}
            className="w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-3 relative overflow-hidden"
            style={{ 
              background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
              color: '#fff'
            }}
          >
            {/* Shimmer effect */}
            <motion.div 
              animate={{ x: ['-100%', '100%'] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />
            <div className="relative flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                <FiShield className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold">Admin Demo</div>
                <div className="text-xs text-white/70">Access admin dashboard</div>
              </div>
            </div>
          </motion.button>

          {/* Toggle Login/Signup */}
          <div className="mt-6 text-center">
            <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="font-semibold hover:underline"
                style={{ color: '#22c55e' }}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </motion.div>

        {/* Back to Home */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center"
        >
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
            style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}
          >
            ← Back to Home
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;
