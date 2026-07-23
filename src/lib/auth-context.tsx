'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { api } from './api';
import { User, LoginCredentials } from './types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  expiresAt: number | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const clearExpiryTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const scheduleProactiveTimer = (targetExpiresAt: number) => {
    clearExpiryTimer();
    const remainingMs = targetExpiresAt - Date.now();
    if (remainingMs > 0) {
      timerRef.current = setTimeout(() => {
        logout();
        window.dispatchEvent(new CustomEvent('auth:session-expired'));
      }, remainingMs);
    } else {
      logout();
      window.dispatchEvent(new CustomEvent('auth:session-expired'));
    }
  };

  useEffect(() => {
    const handleSessionExpired = () => {
      clearExpiryTimer();
      setUser(null);
      setExpiresAt(null);
      localStorage.removeItem('token');
      localStorage.removeItem('token_expires_at');
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);

    const token = localStorage.getItem('token');
    const storedExpiresAt = localStorage.getItem('token_expires_at');

    if (token) {
      const expiresAtNum = storedExpiresAt ? Number(storedExpiresAt) : Date.now() + 3600 * 1000;
      setExpiresAt(expiresAtNum);

      if (Date.now() >= expiresAtNum) {
        handleSessionExpired();
        setIsLoading(false);
        return;
      }

      scheduleProactiveTimer(expiresAtNum);

      api.auth
        .me()
        .then((userData: any) => {
          setUser(userData);
        })
        .catch(() => {
          handleSessionExpired();
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }

    return () => {
      clearExpiryTimer();
      window.removeEventListener('auth:session-expired', handleSessionExpired);
    };
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await api.auth.login(credentials);
      const tokenExpiresAt = Date.now() + (response.expiresIn || 3600) * 1000;

      localStorage.setItem('token', response.accessToken);
      localStorage.setItem('token_expires_at', String(tokenExpiresAt));

      setUser(response.user);
      setExpiresAt(tokenExpiresAt);
      scheduleProactiveTimer(tokenExpiresAt);
    } catch (error: any) {
      console.error('Auth context login error:', error);
      throw error;
    }
  };

  const logout = () => {
    clearExpiryTimer();
    localStorage.removeItem('token');
    localStorage.removeItem('token_expires_at');
    setUser(null);
    setExpiresAt(null);
    api.auth.logout().catch(console.error);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
        expiresAt,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
