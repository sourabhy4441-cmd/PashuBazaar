import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, logoutUser, getCurrentUser } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('pashu_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  // Sync with /auth/me on mount if token is present
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('pashu_token');
      if (token) {
        try {
          const res = await getCurrentUser();
          if (res?.user) {
            setUser(res.user);
            localStorage.setItem('pashu_user', JSON.stringify(res.user));
          }
        } catch (err) {
          console.warn('Session expired or invalid, logging out', err.message);
          localStorage.removeItem('pashu_token');
          localStorage.removeItem('pashu_user');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await loginUser({ email, password });
    if (res.token) {
      localStorage.setItem('pashu_token', res.token);
    }
    if (res.user) {
      localStorage.setItem('pashu_user', JSON.stringify(res.user));
      setUser(res.user);
    }
    return res.user;
  };

  const register = async (userData) => {
    const res = await registerUser(userData);
    if (res.token) {
      localStorage.setItem('pashu_token', res.token);
    }
    if (res.user) {
      localStorage.setItem('pashu_user', JSON.stringify(res.user));
      setUser(res.user);
    }
    return res.user;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (e) {
      // Continue client cleanup even if network fails
    }
    localStorage.removeItem('pashu_token');
    localStorage.removeItem('pashu_user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('pashu_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isSeller: user?.role === 'seller',
    isAdmin: user?.role === 'admin',
    isBuyer: user?.role === 'buyer',
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
