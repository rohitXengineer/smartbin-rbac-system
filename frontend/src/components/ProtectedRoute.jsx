/**
 * ProtectedRoute & AdminRoute
 * 
 * Role-based access control components:
 *  - ProtectedRoute: requires any authenticated user
 *  - AdminRoute:     requires authenticated user with role === 'admin'
 */

import { Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLock, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

// ─── Spinner shown while auth state is being resolved ────────────────────────
const AuthLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className="w-12 h-12 rounded-full border-4 border-emerald-500 border-t-transparent"
    />
  </div>
);

// ─── Unauthorised splash (shown briefly before redirect) ─────────────────────
const UnauthorisedSplash = ({ isAdmin = false }) => {
  const { darkMode } = useTheme();
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-6"
      style={{
        background: darkMode
          ? 'linear-gradient(135deg, #0a0f0d 0%, #111916 100%)'
          : 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center gap-4 text-center px-6"
      >
        <div
          className={`w-20 h-20 rounded-2xl flex items-center justify-center ${
            isAdmin
              ? 'bg-gradient-to-br from-purple-500 to-purple-700'
              : 'bg-gradient-to-br from-red-400 to-red-600'
          }`}
        >
          {isAdmin ? (
            <FiShield className="w-10 h-10 text-white" />
          ) : (
            <FiLock className="w-10 h-10 text-white" />
          )}
        </div>
        <h2
          className="text-2xl font-bold"
          style={{ color: darkMode ? '#fff' : '#111' }}
        >
          {isAdmin ? 'Admin Access Required' : 'Login Required'}
        </h2>
        <p style={{ color: darkMode ? '#9ca3af' : '#6b7280' }}>
          {isAdmin
            ? 'You need admin privileges to view this page.'
            : 'Please log in to access this page.'}
        </p>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 rounded-full border-4 border-emerald-500 border-t-transparent mt-2"
        />
        <p className="text-sm" style={{ color: darkMode ? '#6b7280' : '#9ca3af' }}>
          Redirecting…
        </p>
      </motion.div>
    </div>
  );
};

// ─── ProtectedRoute ───────────────────────────────────────────────────────────
/**
 * Wraps any route that requires authentication.
 * Unauthenticated users are redirected to /login,
 * with the original path saved so they can be sent back after login.
 */
export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <AuthLoader />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// ─── AdminRoute ───────────────────────────────────────────────────────────────
/**
 * Wraps any route that requires admin role.
 * Non-admin authenticated users are redirected to /dashboard.
 * Unauthenticated users are redirected to /login.
 */
export const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <AuthLoader />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin()) {
    // Show splash briefly, then redirect
    return (
      <>
        <UnauthorisedSplash isAdmin />
        <Navigate to="/dashboard" replace />
      </>
    );
  }

  return children;
};

export default ProtectedRoute;
