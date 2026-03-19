/**
 * AuthContext — Role-Based Authentication
 *
 * Roles:
 *   "user"  — standard authenticated user
 *   "admin" — full system access (Admin Dashboard, analytics, all uploads)
 *
 * The role is:
 *   1. Stored in the user object in localStorage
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

/** Derive role from user object — falls back to email heuristic for legacy data */
const resolveRole = (userData) => {
  if (userData?.role) return userData.role;
  // Legacy fallback: treat emails containing "admin" as admin
  if (userData?.email?.toLowerCase().includes('admin')) return 'admin';
  return 'user';
};

// ─── Provider ─────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Ensure role is always present
        parsed.role = resolveRole(parsed);
        setUser(parsed);
      }
    } catch (e) {
      console.error('[AuthContext] Failed to parse stored user:', e);
      localStorage.removeItem('user');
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
    localStorage.setItem('user', JSON.stringify(userWithRole));
    localStorage.setItem('accessToken', token);
    setUser(userWithRole);
  }, []);

  // ── logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
  }, []);

  // ── loginAsAdmin (demo / dev) ──────────────────────────────────────────────
  /** One-click admin login for demo purposes — no API call needed */
  const loginAsAdmin = useCallback(() => {
    const adminUser = {
      _id:       'admin-001',
      id:        'admin-001',
      name:      'Admin User',
      email:     'admin@smartbin.ai',
      role:      'admin',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem('user', JSON.stringify(adminUser));
    localStorage.setItem('accessToken', 'mock-admin-token');
    setUser(adminUser);
  }, []);

  // ── role helpers ───────────────────────────────────────────────────────────
  const isAdmin          = useCallback(() => user?.role === 'admin', [user]);
  const isAuthenticated  = useCallback(() => !!user, [user]);
  const hasRole          = useCallback((role) => user?.role === role, [user]);

  // ── updateUser ─────────────────────────────────────────────────────────────
  /** Merge partial updates into the current user (e.g. after profile edit) */
  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...partial, role: resolveRole({ ...prev, ...partial }) };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = {
    user,
    loading,
    login,
    logout,
    loginAsAdmin,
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
