'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  apiRequest,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  UNAUTHORIZED_EVENT,
} from '@/lib/api';
import type { AuthResponse, PublicUser } from '@/lib/types';

interface AuthContextValue {
  user: PublicUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<PublicUser>;
  register: (name: string, email: string, password: string) => Promise<PublicUser>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUser: (user: PublicUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUserState] = useState<PublicUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    const stored = getStoredToken();
    if (!stored) {
      setToken(null);
      setUserState(null);
      setIsLoading(false);
      return;
    }

    try {
      const me = await apiRequest<PublicUser>('/auth/me', {
        skipAuthRedirect: true,
      });
      setToken(stored);
      setUserState(me);
    } catch {
      clearStoredToken();
      setToken(null);
      setUserState(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrapSession() {
      const stored = getStoredToken();
      if (!stored) {
        if (!cancelled) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const me = await apiRequest<PublicUser>('/auth/me', {
          skipAuthRedirect: true,
        });
        if (!cancelled) {
          setToken(stored);
          setUserState(me);
        }
      } catch {
        clearStoredToken();
        if (!cancelled) {
          setToken(null);
          setUserState(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void bootstrapSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUserState(null);
      queryClient.clear();
      if (window.location.pathname !== '/login') {
        const redirect = encodeURIComponent(
          window.location.pathname + window.location.search,
        );
        router.replace(`/login?redirect=${redirect}`);
      }
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [queryClient, router]);

  const login = useCallback(
    async (email: string, password: string): Promise<PublicUser> => {
      const data = await apiRequest<AuthResponse>('/auth/login', {
        method: 'POST',
        body: { email, password },
        skipAuthRedirect: true,
      });
      setStoredToken(data.accessToken);
      setToken(data.accessToken);
      setUserState(data.user);
      queryClient.clear();
      return data.user;
    },
    [queryClient],
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<PublicUser> => {
      const data = await apiRequest<AuthResponse>('/auth/register', {
        method: 'POST',
        body: { name, email, password },
        skipAuthRedirect: true,
      });
      setStoredToken(data.accessToken);
      setToken(data.accessToken);
      setUserState(data.user);
      queryClient.clear();
      return data.user;
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUserState(null);
    queryClient.clear();
  }, [queryClient]);

  const setUser = useCallback((nextUser: PublicUser) => {
    setUserState(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
      setUser,
    }),
    [user, token, isLoading, login, register, logout, refreshUser, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus dipanggil di dalam AuthProvider');
  }
  return ctx;
}
