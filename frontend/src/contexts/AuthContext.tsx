import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ApiError,
  apiFetch,
  getAccessToken,
  setAccessToken,
  UNAUTHORIZED_EVENT,
} from '../lib/api';
import type { AuthUserProfile, UserRole } from '../types';

export interface QuickHeadOption {
  id: string;
  fullName: string;
  teamNames: string[];
}

interface AuthConfigResponse {
  authRequired: boolean;
  heads: QuickHeadOption[];
}

interface AuthContextValue {
  user: AuthUserProfile | null;
  loading: boolean;
  authError: string | null;
  authRequired: boolean;
  availableHeads: QuickHeadOption[];
  signIn: (params: {
    username: string;
    password: string;
    role: UserRole;
    userId?: string;
  }) => Promise<AuthUserProfile>;
  enterPortal: (role: UserRole, userId?: string) => Promise<AuthUserProfile>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<AuthUserProfile | null>;
  refreshConfig: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authRequired, setAuthRequired] = useState<boolean>(false);
  const [availableHeads, setAvailableHeads] = useState<QuickHeadOption[]>([]);

  const fetchConfig = useCallback(async (): Promise<AuthConfigResponse> => {
    try {
      const cfg = await apiFetch<AuthConfigResponse>('/auth/config', { auth: false });
      setAuthRequired(cfg.authRequired);
      setAvailableHeads(cfg.heads ?? []);
      return cfg;
    } catch {
      return { authRequired: false, heads: [] };
    }
  }, []);

  const enterPortal = useCallback(
    async (role: UserRole, userId?: string): Promise<AuthUserProfile> => {
      setAuthError(null);
      const res = await apiFetch<{ accessToken: string; user: AuthUserProfile }>('/auth/enter', {
        method: 'POST',
        auth: false,
        body: { role, ...(userId ? { userId } : {}) },
      });
      setAccessToken(res.accessToken);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const loadProfileFromApi = useCallback(async (): Promise<AuthUserProfile | null> => {
    if (!getAccessToken()) {
      setUser(null);
      setAuthError(null);
      return null;
    }

    try {
      const profile = await apiFetch<AuthUserProfile>('/auth/me');
      setUser(profile);
      setAuthError(null);
      return profile;
    } catch (err) {
      setUser(null);
      if (err instanceof ApiError && err.status === 401) {
        setAccessToken(null);
      } else if (err instanceof ApiError) {
        setAuthError(err.message);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const cfg = await fetchConfig();
      const existing = await loadProfileFromApi();

      // When password auth is off, open Admin automatically with zero login prompt
      // (except when opening a direct Team Head portal link /head/portal/:headId).
      const isDirectHeadPortal =
        typeof window !== 'undefined' && window.location.pathname.startsWith('/head/portal/');

      if (!existing && !cfg.authRequired && !isDirectHeadPortal) {
        let lastErr: unknown = null;
        for (let attempt = 0; attempt < 3; attempt += 1) {
          try {
            await enterPortal('admin');
            lastErr = null;
            break;
          } catch (err) {
            lastErr = err;
            await new Promise((r) => setTimeout(r, 700));
          }
        }
        if (lastErr && mounted) {
          setAuthError(
            lastErr instanceof Error ? lastErr.message : 'Unable to connect to WorkTrack.'
          );
        }
      }
    })().finally(() => {
      if (mounted) setLoading(false);
    });

    const onUnauthorized = () => {
      if (!mounted) return;
      setUser(null);
      setAuthError(null);
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);

    return () => {
      mounted = false;
      window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    };
  }, [enterPortal, fetchConfig, loadProfileFromApi]);

  const signIn = useCallback(
    async (params: {
      username: string;
      password: string;
      role: UserRole;
      userId?: string;
    }): Promise<AuthUserProfile> => {
      setAuthError(null);
      const res = await apiFetch<{ accessToken: string; user: AuthUserProfile }>('/auth/login', {
        method: 'POST',
        auth: false,
        body: {
          username: params.username.trim(),
          password: params.password,
          role: params.role,
          ...(params.userId ? { userId: params.userId } : {}),
        },
      });
      setAccessToken(res.accessToken);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const signOut = useCallback(async () => {
    setAccessToken(null);
    setUser(null);
    setAuthError(null);
  }, []);

  const refreshConfig = useCallback(async () => {
    await fetchConfig();
  }, [fetchConfig]);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authError,
      authRequired,
      availableHeads,
      signIn,
      enterPortal,
      signOut,
      refreshProfile: loadProfileFromApi,
      refreshConfig,
    }),
    [
      user,
      loading,
      authError,
      authRequired,
      availableHeads,
      signIn,
      enterPortal,
      signOut,
      loadProfileFromApi,
      refreshConfig,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
