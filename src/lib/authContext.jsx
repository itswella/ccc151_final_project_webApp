import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      try {
        const { user: currentUser } = await api.get('/api/auth/me');
        setSession(true);
        setUser(currentUser);
      } catch (_error) {
        setSession(false);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }

    loadSession();
  }, []);

  const signIn = async ({ email, password }) => {
    try {
      const { token, user: loggedUser } = await api.post('/api/auth/login', { email, password });
      localStorage.setItem('bb_token', token);
      setSession(true);
      setUser(loggedUser);
      return { error: null };
    } catch (error) {
      return { error: error?.error || 'Unable to sign in' };
    }
  };

  const signUp = async ({ email, password }) => {
    try {
      const { token, user: registeredUser } = await api.post('/api/auth/register', { email, password });
      localStorage.setItem('bb_token', token);
      setSession(true);
      setUser(registeredUser);
      return { error: null };
    } catch (error) {
      return { error: error?.error || 'Unable to register' };
    }
  };

  const signOut = async () => {
    localStorage.removeItem('bb_token');
    setSession(false);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      session,
      user,
      authLoading,
      signIn,
      signUp,
      signOut,
    }),
    [session, user, authLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
