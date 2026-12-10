import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('rs_token');
    if (!token) return setLoading(false);
    api
      .get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => localStorage.removeItem('rs_token'))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (token, u) => {
    localStorage.setItem('rs_token', token);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('rs_token');
    setUser(null);
  };

  const refreshUser = async () => {
    const r = await api.get('/auth/me');
    setUser(r.data.user);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, saveSession, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
