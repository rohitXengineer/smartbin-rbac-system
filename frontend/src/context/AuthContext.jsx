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

const resolveRole = (data) => data?.role === 'admin' ? 'admin' : 'user';

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token=localStorage.getItem("accessToken");
    if(!token){setLoading(false);return}
    const controller=new AbortController();
    fetch("/api/auth/me",{headers:{Authorization:"Bearer "+token},signal:controller.signal})
      .then(async response=>{
        if(!response.ok)throw Error("Session expired");
        const {data}=await response.json();
        if(!controller.signal.aborted) setUser(data.user || data);
      })
      .catch(()=>{
        if(!controller.signal.aborted) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("user");
          setUser(null);
        }
      })
      .finally(()=>{if(!controller.signal.aborted)setLoading(false)});
    return ()=>controller.abort();
  }, []);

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
