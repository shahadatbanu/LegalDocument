'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '@/lib/api';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'client' | 'lawyer' | 'admin';
  avatar?: string;
  subscription?: {
    plan: string;
    status: string;
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: () => void;
  updateUser: (updates: any) => void;
  hasRole: (...roles: string[]) => boolean;
  hasPlan: (minPlan: string) => boolean;
  isSubscribed: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const token = localStorage.getItem('lexova_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await authAPI.getMe();
      setUser(data.user);
    } catch {
      localStorage.removeItem('lexova_token');
      localStorage.removeItem('lexova_user');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('lexova_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (formData: any) => {
    const { data } = await authAPI.register(formData);
    localStorage.setItem('lexova_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('lexova_token');
    localStorage.removeItem('lexova_user');
    setUser(null);
  };

  const updateUser = (updates: any) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  };

  const hasRole = (...roles: string[]) => {
    return user ? roles.includes(user.role) : false;
  };

  const hasPlan = (minPlan: string) => {
    if (!user) return false;
    const order = { free: 0, basic: 1, pro: 2, enterprise: 3 };
    return (order[user.subscription?.plan as keyof typeof order] || 0) >= (order[minPlan as keyof typeof order] || 0);
  };

  const isSubscribed = () => {
    return user ? user.subscription?.status === 'active' || user.subscription?.plan === 'free' : false;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, hasRole, hasPlan, isSubscribed }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
