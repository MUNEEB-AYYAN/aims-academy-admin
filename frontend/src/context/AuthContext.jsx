import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const onUnauthorized = () => { setAdmin(null); localStorage.removeItem('aims_token'); };
    window.addEventListener('aims:unauthorized', onUnauthorized);
    const token = localStorage.getItem('aims_token');
    if (!token) { setLoading(false); return () => window.removeEventListener('aims:unauthorized', onUnauthorized); }
    api.get('/auth/me').then(({ data }) => setAdmin(data.admin)).catch(() => localStorage.removeItem('aims_token')).finally(() => setLoading(false));
    return () => window.removeEventListener('aims:unauthorized', onUnauthorized);
  }, []);
  const value = useMemo(() => ({
    admin, loading,
    async login(credentials) { const { data } = await api.post('/auth/login', credentials); localStorage.setItem('aims_token', data.token); setAdmin(data.admin); },
    logout() { localStorage.removeItem('aims_token'); setAdmin(null); }
  }), [admin, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
