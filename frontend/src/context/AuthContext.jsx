import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient } from '../api/client';

const AuthContext = createContext(null);
const TOKEN_KEY = 'ttrpg_token';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const persistToken = useCallback((value) => {
    setToken(value);
    if (value) {
      localStorage.setItem(TOKEN_KEY, value);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, []);

  const fetchProfile = useCallback(async () => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { user: currentUser } = await apiClient.get('/auth/me', token);
      setUser(currentUser);
    } catch (err) {
      persistToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [persistToken, token]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const register = async (form) => {
    setError(null);
    const { token: newToken, user: newUser } = await apiClient.post('/auth/register', form);
    persistToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const login = async (credentials) => {
    setError(null);
    const { token: newToken, user: currentUser } = await apiClient.post('/auth/login', credentials);
    persistToken(newToken);
    setUser(currentUser);
    return currentUser;
  };

  const logout = () => {
    persistToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, error, setError, login, register, logout }}>
      {loading ? <div className="app-loading">Waking the realm...</div> : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
