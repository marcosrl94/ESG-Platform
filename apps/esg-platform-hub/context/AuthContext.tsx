import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, type AuthUser } from '../services/api';
import {
  storeSession,
  storeRefreshToken,
  clearSession,
  isSessionValid,
  getStoredUser,
  getStoredToken,
  getStoredRefreshToken,
} from '../utils/sessionManager';

interface User extends AuthUser {
  permissions?: Record<string, boolean>;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean, keepSignedIn?: boolean) => Promise<void>;
  loginWithGoogle: (rememberMe?: boolean, keepSignedIn?: boolean, credential?: string) => Promise<void>;
  register: (data: { email: string; password: string; name: string }, rememberMe?: boolean, keepSignedIn?: boolean) => Promise<void>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USE_API = true; // Siempre usar API (Railway) para compartir sesión entre módulos

/** Credenciales demo - login local sin backend */
const DEMO_EMAIL = 'demo@esg.local';
const DEMO_PASSWORD = 'demo123';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStoredUser = async () => {
      try {
        // Sesión demo
        const storedUser = getStoredUser();
        const storedToken = getStoredToken();
        if (storedToken === 'demo-token' && storedUser && isSessionValid()) {
          setUser(storedUser as User);
          setIsLoading(false);
          return;
        }

        const credential =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('credential') ||
              new URLSearchParams(window.location.hash.slice(1)).get('id_token')
            : null;

        if (credential && USE_API) {
          try {
            const result = await authApi.loginWithGoogle(credential);
            if (result?.user && result?.token) {
              storeSession(result.user, result.token, { keepSignedIn: true, authProvider: 'google' });
              if (result.refreshToken) storeRefreshToken(result.refreshToken);
              setUser({
                ...result.user,
                avatarUrl: result.user.avatarUrl ?? result.user.avatar_url,
              });
            }
            window.history.replaceState({}, document.title, window.location.pathname);
          } catch (e) {
            setError((e as Error).message);
          }
          setIsLoading(false);
          return;
        }

        if (!isSessionValid()) {
          setIsLoading(false);
          return;
        }

        const storedUserData = getStoredUser();
        const storedTokenVal = getStoredToken();

        if (!storedUserData || !storedTokenVal) {
          setIsLoading(false);
          return;
        }

        if (USE_API) {
          try {
            authApi.setToken(storedTokenVal);
            const { user: apiUser } = await authApi.getCurrentUser();
            const merged: User = {
              ...storedUserData,
              ...apiUser,
              avatarUrl: (apiUser as { avatarUrl?: string; avatar_url?: string })?.avatarUrl ??
                (apiUser as { avatarUrl?: string; avatar_url?: string })?.avatar_url ??
                (storedUserData as { avatarUrl?: string }).avatarUrl,
            };
            setUser(merged);
          } catch {
            clearSession();
          }
        } else {
          setUser(storedUserData as User);
        }
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
    };

    loadStoredUser();
  }, []);

  const login = async (
    email: string,
    password: string,
    rememberMe = false,
    keepSignedIn = false
  ) => {
    setError(null);
    try {
      // Demo: acceso local sin backend
      if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
        const demoUser: User = {
          id: 'demo-user',
          email: DEMO_EMAIL,
          name: 'Usuario Demo',
          role: 'Analyst',
          avatarUrl: null,
        };
        storeSession(demoUser, 'demo-token', {
          rememberMe: true,
          keepSignedIn: true,
          authProvider: 'local',
        });
        setUser(demoUser);
        return;
      }
      const res = await authApi.login(email, password);
      if (!res?.user || !res?.token) throw new Error('Invalid response');
      storeSession(res.user, res.token, { rememberMe, keepSignedIn, authProvider: 'local' });
      if (res.refreshToken) storeRefreshToken(res.refreshToken);
      setUser(res.user as User);
    } catch (e) {
      setError((e as Error).message);
      throw e;
    }
  };

  const loginWithGoogle = async (
    rememberMe = false,
    keepSignedIn = false,
    credential?: string
  ) => {
    setError(null);
    if (!credential) {
      setError('Credential required');
      return;
    }
    try {
      if (USE_API) {
        const res = await authApi.loginWithGoogle(credential);
        if (!res?.user || !res?.token) throw new Error('Invalid response');
        storeSession(res.user, res.token, {
          rememberMe,
          keepSignedIn: keepSignedIn || true,
          authProvider: 'google',
        });
        if (res.refreshToken) storeRefreshToken(res.refreshToken);
        setUser({
          ...res.user,
          avatarUrl: res.user.avatarUrl ?? res.user.avatar_url,
        } as User);
      } else {
        const payload = JSON.parse(atob(credential.split('.')[1]));
        const localUser: User = {
          id: `google-${payload.sub}`,
          email: payload.email,
          name: payload.name,
          role: 'Analyst',
          avatarUrl: payload.picture,
        };
        storeSession(localUser, credential, {
          rememberMe,
          keepSignedIn: keepSignedIn || true,
          authProvider: 'google',
        });
        setUser(localUser);
      }
    } catch (e) {
      setError((e as Error).message);
      throw e;
    }
  };

  const register = async (
    data: { email: string; password: string; name: string },
    rememberMe = false,
    keepSignedIn = false
  ) => {
    setError(null);
    try {
      const res = await authApi.register(data);
      if (!res?.user || !res?.token) throw new Error('Invalid response');
      storeSession(res.user, res.token, { rememberMe, keepSignedIn, authProvider: 'local' });
      if (res.refreshToken) storeRefreshToken(res.refreshToken);
      setUser(res.user as User);
    } catch (e) {
      setError((e as Error).message);
      throw e;
    }
  };

  const logout = async () => {
    try {
      if (USE_API) {
        const rt = getStoredRefreshToken();
        if (rt) await authApi.logout(rt);
      }
    } catch {
      // ignore
    }
    clearSession();
    setUser(null);
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        loginWithGoogle,
        register,
        logout,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
