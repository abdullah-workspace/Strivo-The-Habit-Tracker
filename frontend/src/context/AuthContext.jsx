import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import authService from '../services/authService';
import { TOKEN_STORAGE_KEY, unauthorizedEvent } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    const handleUnauthorized = () => {
      setUser(null);
      setSessionError('Your session expired. Please sign in again.');
    };
    window.addEventListener(unauthorizedEvent, handleUnauthorized);

    if (!token) {
      setIsLoading(false);
      return () => window.removeEventListener(unauthorizedEvent, handleUnauthorized);
    }

    let active = true;
    authService.getCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        if (active) {
          if (window.localStorage.getItem(TOKEN_STORAGE_KEY)) {
            setSessionError('We could not verify your saved session. Check your connection and sign in again.');
          } else {
            setUser(null);
            setSessionError('Your session expired. Please sign in again.');
          }
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      window.removeEventListener(unauthorizedEvent, handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    setSessionError('');
    const authenticatedUser = await authService.login(credentials);
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const register = useCallback(async (details) => {
    setSessionError('');
    const authenticatedUser = await authService.register(details);
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const refreshUser = useCallback(async () => {
    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
    return currentUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, sessionError, login, register, refreshUser, logout }),
    [user, isLoading, sessionError, login, register, refreshUser, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}

export { AuthContext };
