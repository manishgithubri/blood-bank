import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('blood_app_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [donorProfile, setDonorProfile] = useState(() => {
    const saved = localStorage.getItem('blood_app_donor');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('blood_app_token') || null);
  const [loading, setLoading] = useState(true);

  // Validate session on mount
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('blood_app_token');
      if (storedToken) {
        try {
          const res = await authAPI.getMe();
          if (res.data.success) {
            setUser(res.data.user);
            setDonorProfile(res.data.donor);
            localStorage.setItem('blood_app_user', JSON.stringify(res.data.user));
            if (res.data.donor) {
              localStorage.setItem('blood_app_donor', JSON.stringify(res.data.donor));
            } else {
              localStorage.removeItem('blood_app_donor');
            }
          }
        } catch (err) {
          // Token expired or invalid
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    if (res.data.success) {
      const { token: receivedToken, user: receivedUser, donor: receivedDonor } = res.data;
      setToken(receivedToken);
      setUser(receivedUser);
      setDonorProfile(receivedDonor || null);

      localStorage.setItem('blood_app_token', receivedToken);
      localStorage.setItem('blood_app_user', JSON.stringify(receivedUser));
      if (receivedDonor) {
        localStorage.setItem('blood_app_donor', JSON.stringify(receivedDonor));
      } else {
        localStorage.removeItem('blood_app_donor');
      }
      return res.data;
    }
  };

  const register = async (registerData) => {
    const res = await authAPI.register(registerData);
    if (res.data.success) {
      const { token: receivedToken, user: receivedUser, donor: receivedDonor } = res.data;
      setToken(receivedToken);
      setUser(receivedUser);
      setDonorProfile(receivedDonor || null);

      localStorage.setItem('blood_app_token', receivedToken);
      localStorage.setItem('blood_app_user', JSON.stringify(receivedUser));
      if (receivedDonor) {
        localStorage.setItem('blood_app_donor', JSON.stringify(receivedDonor));
      } else {
        localStorage.removeItem('blood_app_donor');
      }
      return res.data;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setDonorProfile(null);
    localStorage.removeItem('blood_app_token');
    localStorage.removeItem('blood_app_user');
    localStorage.removeItem('blood_app_donor');
  };

  const updateDonorState = (newDonor) => {
    setDonorProfile(newDonor);
    if (newDonor) {
      localStorage.setItem('blood_app_donor', JSON.stringify(newDonor));
    }
  };

  const value = {
    user,
    donorProfile,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'admin',
    isDonor: user?.role === 'donor',
    isReceiver: user?.role === 'receiver',
    login,
    register,
    logout,
    updateDonorState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
