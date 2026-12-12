/**
 * AuthContext — Role-Based Authentication
 *
 * Roles:
 *   "user"  — standard authenticated user
 *   "admin" — full system access (Admin Dashboard, analytics, all uploads)
 *
 * The role is:
 *   1. Stored in the user object in window.demoStore
 *   2. Embedded in the JWT payload by the backend
 *   3. Returned in the login/signup API response
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const resolveRole = (data) => data?.role === 'admin' ? 'admin' : 'user';

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate from window.demoStore on mount
  useEffect(() => {
    try {
      const stored = window.demoStore.getItem('user');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Ensure role is always present
        parsed.role = resolveRole(parsed);
        setUser(parsed);
      }
    } catch (e) {
      console.error('[AuthContext] Failed to parse stored user:', e);
      window.demoStore.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  // ── login ──────────────────────────────────────────────────────────────────
  /**
   * Called after a successful API login/signup.
   * @param {object} userData  — user object from the API response
   * @param {string} token     — JWT access token
   */
  const login = useCallback((userData, token) => {
    const userWithRole = {
      ...userData,
      role: resolveRole(userData),
      token,
    };
    window.demoStore.setItem('user', JSON.stringify(userWithRole));
    window.demoStore.setItem('accessToken', token);
    setUser(userWithRole);
  }, []);

  // ── logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    window.demoStore.removeItem('user');
    window.demoStore.removeItem('accessToken');
    window.demoStore.removeItem('refreshToken');
    setUser(null);
  }, []);

  const isAdmin          = useCallback(() => user?.role === 'admin', [user]);
  const isAuthenticated  = useCallback(() => !!user, [user]);
  const hasRole          = useCallback((role) => user?.role === role, [user]);

  // ── updateUser ─────────────────────────────────────────────────────────────
  /** Merge partial updates into the current user (e.g. after profile edit) */
  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...partial, role: resolveRole({ ...prev, ...partial }) };
      window.demoStore.setItem('user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = {
    user,
    loading,
    login,
    logout,
    isAdmin,
    isAuthenticated,
    hasRole,
    updateUser,
    setUser,   // kept for backward-compat with any direct callers
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
