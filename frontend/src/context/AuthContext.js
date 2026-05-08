import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('lexova_token');
    if (!token) { setLoading(false); return; }
    try {
      const { data } = await authAPI.getMe();
      setUser(data.data.user);
    } catch {
      localStorage.removeItem('lexova_token');
      localStorage.removeItem('lexova_user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('lexova_token', data.token);
    setUser(data.data.user);
    return data.data.user;
  };

  const register = async (formData) => {
    const { data } = await authAPI.register(formData);
    localStorage.setItem('lexova_token', data.token);
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = () => {
    localStorage.removeItem('lexova_token');
    localStorage.removeItem('lexova_user');
    setUser(null);
  };

  const updateUser = (updates) => setUser(prev => ({ ...prev, ...updates }));

  const hasRole = (...roles) => roles.includes(user?.role);
  const hasPlan = (minPlan) => {
    const order = { free: 0, basic: 1, pro: 2, enterprise: 3 };
    return order[user?.subscription?.plan || 'free'] >= order[minPlan];
  };
  const isSubscribed = () => user?.subscription?.status === 'active' || user?.subscription?.plan === 'free';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, hasRole, hasPlan, isSubscribed }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
