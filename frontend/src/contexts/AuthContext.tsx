'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiRequest } from '@/lib/api';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'patient' | 'specialist' | 'admin';
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  login: (identifier: string, password: string) => Promise<{ success: boolean; role?: string; error?: string }>;
  logout: () => Promise<void>;
  register: (data: any, role: 'patient' | 'specialist') => Promise<{ success: boolean; error?: string }>;
  updateUser: (data: Partial<User>, syncRemote?: boolean) => Promise<void>;
  refreshUser: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const data = await apiRequest<{ user: User }>('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
    apiRequest('/content/visit', { method: 'POST' }).catch(() => {});
  }, []);

  const login = async (identifier: string, password: string) => {
    try {
      const data = await apiRequest<{ user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      setUser(data.user);
      return { success: true, role: data.user.role };
    } catch (err: any) {
      return { success: false, error: err.message || 'بيانات الدخول غير صحيحة' };
    }
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {}
    setUser(null);
  };

  const register = async (data: any, role: 'patient' | 'specialist') => {
    try {
      const res = await apiRequest<{ user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...data, role }),
      });
      setUser(res.user);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'تعذر إنشاء الحساب' };
    }
  };

  const updateUser = async (data: Partial<User>, syncRemote = true) => {
    if (!user) return;
    setUser((prev) => (prev ? { ...prev, ...data } : prev));
    if (syncRemote) {
      try {
        const res = await apiRequest<{ user: User }>('/users/profile', {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        setUser((prev) => (prev ? { ...prev, ...res.user } : res.user));
      } catch {}
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, updateUser, refreshUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
