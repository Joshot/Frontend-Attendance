import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const token =
      localStorage.getItem('dexa_token') || sessionStorage.getItem('dexa_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get<{ data: User }>('/auth/me');
      setUser(res.data.data);
    } catch {
      localStorage.removeItem('dexa_token');
      sessionStorage.removeItem('dexa_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const encodePayload = (text: string) => {
    const key = 'DexaGroup2026';
    const xored = Array.from(text)
      .map((ch, i) =>
        String.fromCharCode(ch.charCodeAt(0) ^ key.charCodeAt(i % key.length)),
      )
      .join('');
    return 'enc:' + btoa(xored);
  };

  const login = async (email: string, password: string, rememberMe = true) => {
    const res = await api.post<{ data: { accessToken: string; user: User } }>(
      '/auth/login',
      { email, password: encodePayload(password) },
    );
    const { accessToken, user: loggedInUser } = res.data.data;
    if (rememberMe) {
      localStorage.setItem('dexa_token', accessToken);
      localStorage.setItem('dexa_saved_email', email);
      sessionStorage.removeItem('dexa_token');
    } else {
      sessionStorage.setItem('dexa_token', accessToken);
      localStorage.removeItem('dexa_token');
      localStorage.removeItem('dexa_saved_email');
    }
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    localStorage.removeItem('dexa_token');
    sessionStorage.removeItem('dexa_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
