import { useCallback, useEffect, useRef, useState } from 'react';
import type { AuthUser, QuickfireState, SyncStatus } from '../types';
import {
  ApiError,
  fetchCurrentUser,
  loginUser,
  pullCloudState,
  pushCloudState,
  registerUser,
} from '../utils/api';

const AUTH_STORAGE_KEY = 'quickfire_auth_v1';
const PUSH_DEBOUNCE_MS = 1500;

interface StoredAuth {
  token: string;
  user: AuthUser;
  lastSyncedAt: string | null;
}

function loadStoredAuth(): StoredAuth | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAuth>;
    if (!parsed.token || !parsed.user?.id || !parsed.user?.email) return null;
    return {
      token: parsed.token,
      user: parsed.user,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return null;
  }
}

function saveStoredAuth(auth: StoredAuth | null): void {
  try {
    if (!auth) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
    }
  } catch {
    // Ignore storage errors
  }
}

/** Returns true when local state holds user data worth migrating to an empty cloud account */
function hasMeaningfulLocalData(state: QuickfireState): boolean {
  if (state.history.length > 0) return true;
  if (Object.keys(state.metrics).length > 0) return true;
  if (Object.keys(state.swaps).length > 0) return true;
  if (Object.keys(state.completedChecks).length > 0) return true;
  if (state.level !== 1 || state.restPreset !== 0 || state.startDay !== 1 || state.currentWeek !== 1) {
    return true;
  }
  if (!state.modifiers.noPushups || state.modifiers.micro || state.modifiers.silent || state.modifiers.standing) {
    return true;
  }
  return false;
}

interface UseCloudAuthOptions {
  state: QuickfireState;
  onApplyCloudState: (patch: Partial<QuickfireState>) => void;
  onNotify?: (message: string) => void;
}

export function useCloudAuth({ state, onApplyCloudState, onNotify }: UseCloudAuthOptions) {
  const initialAuth = useRef<StoredAuth | null>(loadStoredAuth());

  const [token, setToken] = useState<string | null>(() => initialAuth.current?.token ?? null);
  const [user, setUser] = useState<AuthUser | null>(() => initialAuth.current?.user ?? null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(
    () => initialAuth.current?.lastSyncedAt ?? null
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => {
    if (!initialAuth.current?.token) return 'local';
    if (typeof navigator !== 'undefined' && !navigator.onLine) return 'offline';
    return 'synced';
  });

  const stateRef = useRef(state);
  const tokenRef = useRef(token);
  const userRef = useRef(user);
  const lastSyncedRef = useRef(lastSyncedAt);
  const applyCloudRef = useRef(onApplyCloudState);
  const notifyRef = useRef(onNotify);

  const hydratedRef = useRef(false);
  const skipNextPushRef = useRef(false);
  const pushTimerRef = useRef<number | null>(null);
  const isPullingRef = useRef(false);

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { tokenRef.current = token; }, [token]);
  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { lastSyncedRef.current = lastSyncedAt; }, [lastSyncedAt]);
  useEffect(() => { applyCloudRef.current = onApplyCloudState; }, [onApplyCloudState]);
  useEffect(() => { notifyRef.current = onNotify; }, [onNotify]);

  const persistAuth = useCallback((nextToken: string | null, nextUser: AuthUser | null, nextSyncAt: string | null) => {
    if (nextToken && nextUser) {
      saveStoredAuth({ token: nextToken, user: nextUser, lastSyncedAt: nextSyncAt });
    } else {
      saveStoredAuth(null);
    }
  }, []);

  const clearAuthLocal = useCallback((notice?: string) => {
    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    setToken(null);
    setUser(null);
    setLastSyncedAt(null);
    setSyncStatus('local');
    hydratedRef.current = false;
    persistAuth(null, null, null);
    if (notice) notifyRef.current?.(notice);
  }, [persistAuth]);

  const pushNow = useCallback(async (overrideToken?: string) => {
    const activeToken = overrideToken ?? tokenRef.current;
    if (!activeToken) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      return;
    }

    setSyncStatus('syncing');
    try {
      const stamp = new Date().toISOString();
      const res = await pushCloudState(activeToken, stateRef.current, stamp);
      setLastSyncedAt(res.updatedAt);
      setSyncStatus('synced');
      if (userRef.current) {
        persistAuth(activeToken, userRef.current, res.updatedAt);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearAuthLocal('Session expired. Switched to local mode.');
      } else {
        setSyncStatus('offline');
      }
    }
  }, [clearAuthLocal, persistAuth]);

  const pullAndReconcile = useCallback(
    async (activeToken: string, allowMigrate: boolean) => {
      if (isPullingRef.current) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSyncStatus('offline');
        return;
      }

      isPullingRef.current = true;
      setSyncStatus('syncing');
      try {
        const res = await pullCloudState(activeToken);

        if (res.payload && typeof res.payload === 'object') {
          skipNextPushRef.current = true;
          applyCloudRef.current(res.payload);
          setLastSyncedAt(res.updatedAt);
          setSyncStatus('synced');
          if (userRef.current) {
            persistAuth(activeToken, userRef.current, res.updatedAt);
          }
        } else if (allowMigrate && hasMeaningfulLocalData(stateRef.current)) {
          // Smart First-Time Migration: cloud is empty, local has user data -> upload automatically
          const stamp = new Date().toISOString();
          const pushed = await pushCloudState(activeToken, stateRef.current, stamp);
          setLastSyncedAt(pushed.updatedAt);
          setSyncStatus('synced');
          if (userRef.current) {
            persistAuth(activeToken, userRef.current, pushed.updatedAt);
          }
          notifyRef.current?.('Migrated your local Quickfire data to the cloud!');
        } else {
          setSyncStatus('synced');
        }
        hydratedRef.current = true;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearAuthLocal('Session expired. Switched to local mode.');
        } else {
          setSyncStatus('offline');
        }
      } finally {
        isPullingRef.current = false;
      }
    },
    [clearAuthLocal, persistAuth]
  );

  // Track browser online / offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (tokenRef.current) {
        void pushNow(tokenRef.current);
      } else {
        setSyncStatus('local');
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      if (tokenRef.current) {
        setSyncStatus('offline');
      }
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [pushNow]);

  // Verify existing session and pull latest cloud state on initial app load
  useEffect(() => {
    if (!token) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const me = await fetchCurrentUser(token);
        if (cancelled) return;
        setUser(me.user);
        persistAuth(token, me.user, lastSyncedRef.current);
        await pullAndReconcile(token, true);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearAuthLocal('Session expired. Please sign in again.');
        } else {
          setSyncStatus('offline');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // Only run when a stored token is initially present
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pull latest cloud state when app returns to foreground (visibilitychange)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && tokenRef.current) {
        if (typeof navigator !== 'undefined' && navigator.onLine) {
          void pullAndReconcile(tokenRef.current, false);
        } else {
          setSyncStatus('offline');
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [pullAndReconcile]);

  // Debounced auto-push (1.5s) whenever local state changes while signed in
  const firstRenderRef = useRef(true);
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (!token || !hydratedRef.current) return;

    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    if (!isOnline) {
      setSyncStatus('offline');
      return;
    }

    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
    }

    setSyncStatus('syncing');
    pushTimerRef.current = window.setTimeout(() => {
      pushTimerRef.current = null;
      void pushNow();
    }, PUSH_DEBOUNCE_MS);

    return () => {
      if (pushTimerRef.current !== null) {
        window.clearTimeout(pushTimerRef.current);
      }
    };
  }, [state, token, isOnline, pushNow]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const res = await loginUser({ email, password });
      setToken(res.token);
      setUser(res.user);
      tokenRef.current = res.token;
      userRef.current = res.user;
      hydratedRef.current = false;
      persistAuth(res.token, res.user, null);
      await pullAndReconcile(res.token, true);
      notifyRef.current?.(`Signed in as ${res.user.name || res.user.email}`);
    },
    [persistAuth, pullAndReconcile]
  );

  const register = useCallback(
    async (email: string, password: string, name?: string) => {
      const res = await registerUser({ email, password, name });
      setToken(res.token);
      setUser(res.user);
      tokenRef.current = res.token;
      userRef.current = res.user;
      hydratedRef.current = false;
      persistAuth(res.token, res.user, null);
      await pullAndReconcile(res.token, true);
      notifyRef.current?.('Account created & cloud sync enabled!');
    },
    [persistAuth, pullAndReconcile]
  );

  const signOut = useCallback(() => {
    clearAuthLocal('Signed out. Data remains saved locally on this device.');
  }, [clearAuthLocal]);

  const manualSync = useCallback(async () => {
    if (!tokenRef.current) return;
    await pullAndReconcile(tokenRef.current, true);
  }, [pullAndReconcile]);

  return {
    user,
    token,
    syncStatus,
    lastSyncedAt,
    isAuthenticated: Boolean(token && user),
    isOnline,
    signIn,
    register,
    signOut,
    manualSync,
  };
}
