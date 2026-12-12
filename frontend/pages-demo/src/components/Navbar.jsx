import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiX, FiRefreshCw, FiSun, FiMoon, FiBell, FiChevronDown, FiLogOut, FiSettings, FiCamera, FiInfo, FiMail, FiUser } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useScanHistory } from '../hooks/useScanHistory';
import LoginModal from './LoginModal';

const API_BASE = import.meta.env.VITE_API_URL || '/smartbin-rbac-system';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showHealthPanel, setShowHealthPanel] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [responseTime, setResponseTime] = useState(316);
  const [apiStatus, setApiStatus] = useState(true);
  
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const { history, clearHistory } = useScanHistory();
  const location = useLocation();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowMore(false);
        setShowNotifications(false);
        setShowHealthPanel(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const startTime = Date.now();
        const response = await fetch(`${API_BASE}/api/status`, { signal: AbortSignal.timeout(2000) });
        if (response.ok) {
          setResponseTime(Date.now() - startTime);
          setApiStatus(true);
        } else {
          setApiStatus(false);
        }
      } catch {
        setApiStatus(false);
      }
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const primaryLinks = [
    { name: 'Home', path: '/' },
    { name: 'Detection', path: '/detect' },
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Analytics', path: '/analytics' },
  ];

  const moreLinks = [
    { name: 'Camera', path: '/camera', icon: <FiCamera /> },
    { name: 'History', path: '/history', icon: <FiUser /> },
    { name: 'Settings', path: '/settings', icon: <FiSettings /> },
    { name: 'About', path: '#about', icon: <FiInfo />, isAnchor: true },
    { name: 'Contact', path: '#contact', icon: <FiMail />, isAnchor: true },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav 
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{ 
          backgroundColor: scrolled ? (darkMode ? 'rgba(10, 15, 13, 0.95)' : 'rgba(255, 255, 255, 0.95)') : 'transparent',
          backdropFilter: scrolled ? 'blur(10px)' : 'none',
          boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.1)' : 'none'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between h-16">
            {/* LEFT: Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center">
                <FiRefreshCw className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-semibold" style={{ color: darkMode ? '#fff' : '#111' }}>
                SmartBin <span className="text-emerald-500">AI</span>
              </span>
            </Link>

            {/* CENTER: Navigation */}
            <div className="hidden md:flex items-center gap-1" ref={dropdownRef}>
              {primaryLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="relative px-4 py-2 text-sm font-medium rounded-lg transition-colors"
                  style={{ 
                    color: isActive(link.path) ? '#22c55e' : (darkMode ? '#d1d5db' : '#4b5563')
                  }}
                >
                  {link.name}
                  {isActive(link.path) && (
                    <motion.div 
                      layoutId="nav-indicator"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-emerald-500 rounded-full"
                    />
                  )}
                </Link>
              ))}

              {/* More Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowMore(!showMore)}
                  className="flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors"
                  style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}
                >
                  More
                  <FiChevronDown className={`w-4 h-4 transition-transform ${showMore ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {showMore && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full right-0 mt-2 w-48 rounded-xl overflow-hidden py-2"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#ffffff',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                        border: `1px solid ${darkMode ? '#243a31' : '#e5e7eb'}`
                      }}
                    >
                      {moreLinks.map((link) => {
                        const handleClick = () => {
                          setShowMore(false);
                          if (link.isAnchor) {
                            // Navigate to home first, then scroll
                            if (location.pathname !== '/') {
                              window.location.href = '#/' + link.path;
                            } else {
                              const element = document.getElementById(link.path.replace('#', ''));
                              if (element) {
                                element.scrollIntoView({ behavior: 'smooth' });
                              }
                            }
                          }
                        };
                        return link.isAnchor ? (
                          <a
                            key={link.name}
                            href={link.path}
                            onClick={handleClick}
                            className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-emerald-500/10 transition-colors"
                            style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}
                          >
                            <span className="text-emerald-500">{link.icon}</span>
                            {link.name}
                          </a>
                        ) : (
                          <Link
                            key={link.name}
                            to={link.path}
                            onClick={() => setShowMore(false)}
                            className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-emerald-500/10 transition-colors"
                            style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}
                          >
                            <span className="text-emerald-500">{link.icon}</span>
                            {link.name}
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* RIGHT: Status + Icons + Auth */}
            <div className="hidden md:flex items-center gap-3">
              {/* AI Status Badge */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowHealthPanel(!showHealthPanel)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ backgroundColor: darkMode ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)' }}
                >
                  <span className={`w-2 h-2 rounded-full ${apiStatus ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  <span style={{ color: darkMode ? '#22c55e' : '#16a34a' }}>v1.0</span>
                  <span style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>•</span>
                  <span style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>{responseTime}ms</span>
                </button>

                <AnimatePresence>
                  {showHealthPanel && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full right-0 mt-2 w-72 rounded-xl overflow-hidden"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#ffffff',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                        border: `1px solid ${darkMode ? '#243a31' : '#e5e7eb'}`
                      }}
                    >
                      <div className="px-4 py-3 border-b" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                        <span className="font-semibold text-sm" style={{ color: darkMode ? '#fff' : '#111' }}>System Health</span>
                      </div>
                      <div className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${apiStatus ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`} />
                            <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>API Status</span>
                          </div>
                          <span className="text-sm font-medium" style={{ color: apiStatus ? '#22c55e' : '#ef4444' }}>
                            {apiStatus ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Model</span>
                          <span className="text-sm font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>WasteNet v1.0</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Latency</span>
                          <span className="text-sm font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>{responseTime}ms</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Mode</span>
                          <span className="text-sm font-medium" style={{ color: '#22c55e' }}>On device</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>Total Scans</span>
                          <span className="text-sm font-medium" style={{ color: darkMode ? '#fff' : '#111' }}>{history.length}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                  style={{ backgroundColor: darkMode ? '#1a2922' : '#f3f4f6', color: darkMode ? '#9ca3af' : '#6b7280' }}
                >
                  <FiBell size={16} />
                  {history.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full text-[10px] text-white flex items-center justify-center">
                      {history.length}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full right-0 mt-2 w-64 rounded-xl overflow-hidden"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#ffffff',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                        border: `1px solid ${darkMode ? '#243a31' : '#e5e7eb'}`
                      }}
                    >
                      <div className="px-4 py-3 border-b flex justify-between" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                        <span className="font-medium text-sm" style={{ color: darkMode ? '#fff' : '#111' }}>Recent Scans</span>
                        {history.length > 0 && (
                          <button onClick={clearHistory} className="text-xs text-red-400">Clear</button>
                        )}
                      </div>
                      <div className="max-h-48 overflow-y-auto">
                        {history.length === 0 ? (
                          <div className="p-4 text-center text-xs" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
                            No scans yet
                          </div>
                        ) : (
                          history.slice(0, 4).map((scan) => (
                            <Link 
                              key={scan.id} 
                              to="/history"
                              onClick={() => setShowNotifications(false)}
                              className="px-4 py-2 flex items-center gap-3 hover:bg-emerald-500/5"
                            >
                              <div className="w-6 h-6 rounded bg-emerald-500/20 flex items-center justify-center text-emerald-500 text-xs">
                                {scan.waste_type?.[0] || '?'}
                              </div>
                              <span className="text-sm" style={{ color: darkMode ? '#fff' : '#111' }}>{scan.waste_type}</span>
                            </Link>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                style={{ backgroundColor: darkMode ? '#1a2922' : '#f3f4f6', color: darkMode ? '#fbbf24' : '#374151' }}
              >
                {darkMode ? <FiMoon size={16} /> : <FiSun size={16} />}
              </button>

              {/* Auth - Avatar with Dropdown */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2"
                  >
                    <div 
                      className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                      style={{ 
                        backgroundColor: '#22c55e',
                        color: '#fff'
                      }}
                    >
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  </button>
                  
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute right-0 mt-2 w-48 rounded-xl overflow-hidden"
                      style={{ 
                        backgroundColor: darkMode ? '#1a2922' : '#ffffff',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                        border: `1px solid ${darkMode ? '#243a31' : '#e5e7eb'}`
                      }}
                    >
                      <div className="px-4 py-3 border-b" style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb' }}>
                        <p className="font-medium text-sm" style={{ color: darkMode ? '#fff' : '#111' }}>{user.name}</p>
                        <p className="text-xs" style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>{user.email}</p>
                      </div>
                      <div className="p-2">
                        <button
                          onClick={logout}
                          className="w-full px-3 py-2 rounded-lg text-left text-sm flex items-center gap-2 hover:bg-red-500/10"
                          style={{ color: '#ef4444' }}
                        >
                          <FiLogOut size={16} />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600 transition-colors"
                >
                  Login
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden w-9 h-9 flex items-center justify-center"
              style={{ color: darkMode ? '#d1d5db' : '#4b5563' }}
            >
              {isOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t"
              style={{ borderColor: darkMode ? '#243a31' : '#e5e7eb', backgroundColor: darkMode ? '#0a0f0d' : '#ffffff' }}
            >
              <div className="px-4 py-4 space-y-2">
                {[...primaryLinks, ...moreLinks].map((link) => {
                  const handleClick = () => {
                    setIsOpen(false);
                    if (link.isAnchor) {
                      // Navigate to home first, then scroll
                      if (location.pathname !== '/') {
                        window.location.href = '#/' + link.path;
                      } else {
                        const element = document.getElementById(link.path.replace('#', ''));
                        if (element) {
                          element.scrollIntoView({ behavior: 'smooth' });
                        }
                      }
                    }
                  };
                  return link.isAnchor ? (
                    <a
                      key={link.name}
                      href={link.path}
                      onClick={handleClick}
                      className="block px-4 py-2 rounded-lg text-sm font-medium"
                      style={{ 
                        backgroundColor: 'transparent',
                        color: darkMode ? '#d1d5db' : '#4b5563'
                      }}
                    >
                      {link.icon && <span className="mr-2">{link.icon}</span>}
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      key={link.name}
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className="block px-4 py-2 rounded-lg text-sm font-medium"
                      style={{ 
                        backgroundColor: isActive(link.path) ? (darkMode ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.1)') : 'transparent',
                        color: isActive(link.path) ? '#22c55e' : (darkMode ? '#d1d5db' : '#4b5563')
                      }}
                    >
                      {link.icon && <span className="mr-2">{link.icon}</span>}
                      {link.name}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Login Modal */}
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </>
  );
};

export default Navbar;
