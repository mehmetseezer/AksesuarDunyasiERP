'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import api from '@/lib/axios';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  company_id: number;
  subdomain: string;
  company_name: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  authError: string | null;
  login: (email: string, password: string, subdomain: string) => Promise<void>;
  logout: () => Promise<void>;
  retryLoadUser: () => Promise<void>;
  checkAuth: () => Promise<void>;
  isAdmin: boolean;
  isManager: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const router = useRouter();

  const loadUser = async () => {
    // Süper admin rotalarında normal kullanıcı yüklemesini yapma
    if (typeof window !== 'undefined' && window.location.pathname.includes('/super-admin')) {
      setIsLoading(false);
      return;
    }

    const token = localStorage.getItem('accessToken');
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/profile');
      setUser(data);
      setAuthError(null);
    } catch (error: any) {
      // Hata mesajını context'te sakla
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Sunucu ile bağlantı kurulamadı. Lütfen daha sonra tekrar deneyin.';
      setAuthError(message);
      // Token'ları temizle
      localStorage.removeItem('accessToken');
      Cookies.remove('accessToken');
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const retryLoadUser = async () => {
    setIsLoading(true);
    setAuthError(null);
    await loadUser();
  };

  useEffect(() => {
    loadUser();
  }, []);

  const login = async (email: string, password: string, subdomain: string) => {
    try {
      const { data } = await api.post('/auth/login', { email, password, subdomain });

      localStorage.setItem('accessToken', data.access_token);
      Cookies.set('accessToken', data.access_token, { expires: 7, path: '/' });

      setUser(data.user);
      setAuthError(null);

      // Hard redirect (sayfayı yeniden yükler, middleware'in token'ı görmesi için)
      window.location.href = '/';
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Giriş bilgileri hatalı. Lütfen şirket kodunuzu, e-posta adresinizi ve şifrenizi kontrol edin.');
      } else if (error.code === 'ERR_NETWORK') {
        throw new Error('İnternet bağlantınız kopuk veya sunucuya erişilemiyor.');
      } // Aksi halde sunucudan gelen hatayı göster
      throw new Error(error.response?.data?.message || 'Giriş yapılırken bir sorun oluştu. Lütfen tekrar deneyin.');
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error', error);
    } finally {
      localStorage.removeItem('accessToken');
      Cookies.remove('accessToken');
      setUser(null);
      setAuthError(null);
      window.location.href = '/login';
    }
  };

  const isAdmin = user?.role === 'ADMIN';
  const isManager = user?.role === 'MANAGER';

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        authError,
        login,
        logout,
        retryLoadUser: loadUser,
        checkAuth: loadUser,
        isAdmin,
        isManager,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};