import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/endpoints';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isDemo = localStorage.getItem('breaksure_demo_mode') === 'true';
    const demoUserRaw = localStorage.getItem('breaksure_demo_user');
    if (isDemo && demoUserRaw) {
      setUser(JSON.parse(demoUserRaw));
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('breaksure_token');
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem('breaksure_token'))
      .finally(() => setLoading(false));
  }, []);

  const loginSuccess = (token, userProfile) => {
    localStorage.removeItem('breaksure_demo_mode');
    localStorage.removeItem('breaksure_demo_user');
    localStorage.setItem('breaksure_token', token);
    setUser(userProfile);
  };

  const loginDemo = (userProfile) => {
    localStorage.removeItem('breaksure_token');
    localStorage.setItem('breaksure_demo_mode', 'true');
    localStorage.setItem('breaksure_demo_user', JSON.stringify(userProfile));
    setUser(userProfile);
  };

  const logout = () => {
    localStorage.removeItem('breaksure_token');
    localStorage.removeItem('breaksure_demo_mode');
    localStorage.removeItem('breaksure_demo_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginSuccess, loginDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
