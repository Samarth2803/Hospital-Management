import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('dypatil_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('dypatil_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('dypatil_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
          localStorage.setItem('dypatil_user', JSON.stringify(res.data.user));
        } catch (err) {
          console.warn('Session expired or invalid:', err.message);
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user } = res.data;
    localStorage.setItem('dypatil_token', token);
    localStorage.setItem('dypatil_user', JSON.stringify(user));
    setToken(token);
    setUser(user);
    return user;
  };

  const demoLogin = async (role, specificEmail) => {
    let email = 'admin@hospital.com';
    let password = 'admin123';

    if (role === 'doctor') {
      email = specificEmail || 'dr.patil@hospital.com';
      password = 'doctor123';
    } else if (role === 'patient') {
      email = 'patient@hospital.com';
      password = 'patient123';
    }

    return await login(email, password);
  };

  const register = async (patientData) => {
    const res = await api.post('/auth/register', patientData);
    const { token, user } = res.data;
    localStorage.setItem('dypatil_token', token);
    localStorage.setItem('dypatil_user', JSON.stringify(user));
    setToken(token);
    setUser(user);
    return user;
  };

  const logout = () => {
    localStorage.removeItem('dypatil_token');
    localStorage.removeItem('dypatil_user');
    setToken(null);
    setUser(null);
  };

  const updateCurrentUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('dypatil_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        demoLogin,
        register,
        logout,
        updateCurrentUser,
        isAuthenticated: !!token,
        role: user ? user.role : null
      }}
    >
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
