import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiMail, FiLock, FiUser, FiGithub } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const LoginModal = ({ isOpen, onClose }) => {
  const { darkMode } = useTheme();
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const user = {
        id: Date.now().toString(),
        name: name || email.split('@')[0],
        email: email,
        role: 'user'
      };

      window.demoStore.setItem('user', JSON.stringify(user));
      window.demoStore.setItem('accessToken', 'demo-token');

      login(user);
      onClose();
      resetForm();
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const user = {
      id: 'google-' + Date.now(),
      name: 'Google User',
      email: 'user@gmail.com',
      role: 'user',
      provider: 'google'
    };

    window.demoStore.setItem('user', JSON.stringify(user));
    window.demoStore.setItem('accessToken', 'google-token');
    login(user);
    onClose();
    resetForm();
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setName('');
    setError('');
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setError('');
  };

  const inputBg = darkMode ? '#0a0f0d' : '#f9fafb';
  const inputBorder = darkMode ? '#243a31' : '#e5e7eb';
  const textPrimary = darkMode ? '#fff' : '#111';
  const textSecondary = darkMode ? '#9ca3af' : '#6b7280';
  const cardBg = darkMode ? '#1a2922' : '#ffffff';
  const dividerColor = darkMode ? '#243a31' : '#e5e7eb';

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(8px)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="rounded-3xl w-full max-w-md overflow-hidden"
          style={{ 
            backgroundColor: cardBg,
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.5)'
          }}
        >
          {/* Header */}
          <div className="relative p-6 pb-4" style={{ borderBottom: '1px solid ' + dividerColor }}>
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-colors"
              style={{ backgroundColor: darkMode ? '#243a31' : '#f3f4f6', color: darkMode ? '#9ca3af' : '#6b7280' }}
            >
              <FiX size={18} />
            </button>
            
            <h2 className="text-2xl font-bold" style={{ color: textPrimary }}>
              {isRegister ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-sm mt-1" style={{ color: textSecondary }}>
              {isRegister ? 'Join SmartBin AI today' : 'Sign in to continue'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-lg text-sm text-red-400" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
                {error}
              </div>
            )}

            {isRegister && (
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                  Full Name
                </label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: textSecondary }} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-12 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    style={{ 
                      backgroundColor: inputBg,
                      borderColor: inputBorder,
                      color: textPrimary
                    }}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: textSecondary }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-12 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  style={{ 
                    backgroundColor: inputBg,
                    borderColor: inputBorder,
                    color: textPrimary
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: textSecondary }} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-12 pr-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  style={{ 
                    backgroundColor: inputBg,
                    borderColor: inputBorder,
                    color: textPrimary
                  }}
                />
              </div>
            </div>

            {!isRegister && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-gray-300 text-emerald-500 focus:ring-emerald-500" />
                  <span style={{ color: textSecondary }}>Remember me</span>
                </label>
                <button type="button" className="text-emerald-400 hover:text-emerald-300">
                  Forgot password?
                </button>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              style={{ 
                background: 'linear-gradient(135deg, #22c55e, #14b8a6)',
                color: '#fff'
              }}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>{isRegister ? 'Create Account' : 'Sign In'}</>
              )}
            </motion.button>

            {/* Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t" style={{ borderColor: dividerColor }} />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4" style={{ backgroundColor: cardBg, color: textSecondary }}>
                  or continue with
                </span>
              </div>
            </div>

            {/* Social Login */}
            <div className="grid grid-cols-2 gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleGoogleLogin}
                className="py-3 rounded-xl font-medium flex items-center justify-center gap-2"
                style={{ 
                  backgroundColor: inputBg,
                  border: '1px solid ' + inputBorder,
                  color: textPrimary
                }}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                className="py-3 rounded-xl font-medium flex items-center justify-center gap-2"
                style={{ 
                  backgroundColor: inputBg,
                  border: '1px solid ' + inputBorder,
                  color: textPrimary
                }}
              >
                <FiGithub size={20} />
                GitHub
              </motion.button>
            </div>
          </form>

          {/* Footer */}
          <div className="px-6 pb-6 text-center">
            <p className="text-sm" style={{ color: textSecondary }}>
              {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={toggleMode}
                className="text-emerald-400 hover:text-emerald-300 font-medium"
              >
                {isRegister ? 'Sign in' : 'Sign up'}
              </button>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default LoginModal;
