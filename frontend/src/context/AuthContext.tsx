import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { User, ApiResponse } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem('token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Clear any legacy localStorage auth so every new browser session requires login
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    const verifySession = async () => {
      const storedToken = sessionStorage.getItem('token');
      if (storedToken) {
        try {
          const res = await api.get<ApiResponse<{ user: User }>>('/auth/me');
          setUser(res.data.data.user);
          sessionStorage.setItem('user', JSON.stringify(res.data.data.user));
        } catch (err) {
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('user');
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    const handleLogout = () => {
      setUser(null);
      setToken(null);
    };

    const handleWindowFocus = () => {
      if (sessionStorage.getItem('token')) {
        verifySession();
      }
    };

    window.addEventListener('auth-logout', handleLogout);
    window.addEventListener('focus', handleWindowFocus);
    verifySession();

    return () => {
      window.removeEventListener('auth-logout', handleLogout);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', {
      email,
      password,
    });
    const { user: loggedInUser, token: authToken } = res.data.data;
    setUser(loggedInUser);
    setToken(authToken);
    sessionStorage.setItem('token', authToken);
    sessionStorage.setItem('user', JSON.stringify(loggedInUser));
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', {
      name,
      email,
      password,
    });
    const { user: registeredUser, token: authToken } = res.data.data;
    setUser(registeredUser);
    setToken(authToken);
    sessionStorage.setItem('token', authToken);
    sessionStorage.setItem('user', JSON.stringify(registeredUser));
  };

  const logout = () => {
    if (sessionStorage.getItem('token')) {
      api.post('/auth/logout').catch(() => {});
    }
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    setUser(null);
    setToken(null);
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ user, token, loading, isAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
