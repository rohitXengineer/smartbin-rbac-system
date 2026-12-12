import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiSettings, FiMoon, FiSun, FiVolume2, FiVolumeX, FiBell, FiTrash2, FiDownload, FiCheck, FiX } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useScanHistory } from '../hooks/useScanHistory';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Settings = () => {
  const { darkMode, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { history, clearHistory } = useScanHistory();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleClearHistory = () => {
    clearHistory();
    setShowClearConfirm(false);
  };

  return (
    <div className="min-h-screen" style={{ 
      background: darkMode 
        ? 'linear-gradient(135deg, #0a0f0d 0%, #111916 50%, #0d1412 100%)' 
        : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
    }}>
      <Navbar />
      
      <div className="section-padding pt-28 pb-16">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
              ⚙️ Settings
            </h1>
            <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              Manage your account and app preferences
            </p>
          </motion.div>

          {/* Profile Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-6 mb-6"
            style={{ 
              backgroundColor: darkMode ? 'rgba(26, 41, 34, 0.8)' : 'rgba(255, 255, 255, 0.95)',
              border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.08)'}`
            }}
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: darkMode ? '#fff' : '#111' }}>
              <FiUser className="text-emerald-400" />
              Profile
            </h2>
            
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
                    style={{ backgroundColor: '#22c55e', color: '#fff' }}
                  >
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <p className="text-lg font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>
                      {user.name}
                    </p>
                    <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                      {user.email}
                    </p>
                    <span 
                      className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{ backgroundColor: darkMode ? '#1a2922' : '#ecfdf5', color: '#22c55e' }}
                    >
                      {user.role === 'admin' ? '👑 Admin' : '👤 User'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                Please login to view your profile.
              </p>
            )}
          </motion.div>

          {/* Appearance Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl p-6 mb-6"
            style={{ 
              backgroundColor: darkMode ? 'rgba(26, 41, 34, 0.8)' : 'rgba(255, 255, 255, 0.95)',
              border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.08)'}`
            }}
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: darkMode ? '#fff' : '#111' }}>
              <FiSettings className="text-emerald-400" />
              Appearance
            </h2>
            
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                {darkMode ? <FiMoon className="text-emerald-400" /> : <FiSun className="text-amber-400" />}
                <span style={{ color: darkMode ? '#d1d5db' : '#374151' }}>
                  {darkMode ? 'Dark Mode' : 'Light Mode'}
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleTheme}
                className="w-14 h-8 rounded-full flex items-center relative"
                style={{ 
                  backgroundColor: darkMode ? '#22c55e' : '#e5e7eb'
                }}
              >
                <motion.div
                  animate={{ x: darkMode ? 26 : 2 }}
                  className="w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center"
                >
                  {darkMode ? <FiMoon size={14} className="text-emerald-500" /> : <FiSun size={14} className="text-amber-400" />}
                </motion.div>
              </motion.button>
            </div>
          </motion.div>

          {/* Notifications Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl p-6 mb-6"
            style={{ 
              backgroundColor: darkMode ? 'rgba(26, 41, 34, 0.8)' : 'rgba(255, 255, 255, 0.95)',
              border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.08)'}`
            }}
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: darkMode ? '#fff' : '#111' }}>
              <FiBell className="text-emerald-400" />
              Notifications
            </h2>
            
            <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
              <div className="flex items-center gap-3">
                {soundEnabled ? <FiVolume2 className="text-emerald-400" /> : <FiVolumeX className="text-gray-400" />}
                <span style={{ color: darkMode ? '#d1d5db' : '#374151' }}>Sound Effects</span>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="w-12 h-6 rounded-full flex items-center relative"
                style={{ 
                  backgroundColor: soundEnabled ? '#22c55e' : '#6b7280'
                }}
              >
                <div 
                  className="w-5 h-5 rounded-full bg-white shadow-md absolute"
                  style={{ left: soundEnabled ? 26 : 2 }}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <FiBell className={notificationsEnabled ? 'text-emerald-400' : 'text-gray-400'} />
                <span style={{ color: darkMode ? '#d1d5db' : '#374151' }}>Push Notifications</span>
              </div>
              <button
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className="w-12 h-6 rounded-full flex items-center relative"
                style={{ 
                  backgroundColor: notificationsEnabled ? '#22c55e' : '#6b7280'
                }}
              >
                <div 
                  className="w-5 h-5 rounded-full bg-white shadow-md absolute"
                  style={{ left: notificationsEnabled ? 26 : 2 }}
                />
              </button>
            </div>
          </motion.div>

          {/* Data Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl p-6 mb-6"
            style={{ 
              backgroundColor: darkMode ? 'rgba(26, 41, 34, 0.8)' : 'rgba(255, 255, 255, 0.95)',
              border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.08)'}`
            }}
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: darkMode ? '#fff' : '#111' }}>
              <FiDownload className="text-emerald-400" />
              Data Management
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3">
                <div>
                  <p style={{ color: darkMode ? '#d1d5db' : '#374151' }}>Scan History</p>
                  <p className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
                    {history.length} scans recorded
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowClearConfirm(true)}
                  className="px-4 py-2 rounded-lg flex items-center gap-2 text-sm"
                  style={{ 
                    backgroundColor: '#ef4444',
                    color: '#fff'
                  }}
                >
                  <FiTrash2 size={16} />
                  Clear
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Logout Section */}
          {user && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-2xl p-6"
              style={{ 
                backgroundColor: darkMode ? 'rgba(26, 41, 34, 0.8)' : 'rgba(255, 255, 255, 0.95)',
                border: `1px solid ${darkMode ? 'rgba(34, 197, 94, 0.2)' : 'rgba(0, 0, 0, 0.08)'}`
              }}
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={logout}
                className="w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
                style={{ 
                  backgroundColor: '#ef4444',
                  color: '#fff'
                }}
              >
                🚪 Logout
              </motion.button>
            </motion.div>
          )}
        </div>
      </div>

      <Footer />

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
          onClick={() => setShowClearConfirm(false)}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="rounded-2xl p-6 max-w-sm w-full"
            style={{ 
              backgroundColor: darkMode ? '#1a2922' : '#ffffff'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-2" style={{ color: darkMode ? '#fff' : '#111' }}>
              Clear Scan History?
            </h3>
            <p className="mb-6" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
              This will permanently delete all {history.length} scan records. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-2 rounded-lg flex items-center justify-center gap-2"
                style={{ 
                  backgroundColor: darkMode ? '#243a31' : '#e5e7eb',
                  color: darkMode ? '#fff' : '#111'
                }}
              >
                <FiX size={16} />
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleClearHistory}
                className="flex-1 py-2 rounded-lg flex items-center justify-center gap-2"
                style={{ 
                  backgroundColor: '#ef4444',
                  color: '#fff'
                }}
              >
                <FiCheck size={16} />
                Clear
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default Settings;
