import type { AuthUser, QuickfireState } from '../types';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(path, {
    ...options,
    headers,
    cache: 'no-store',
  });

  let data: Record<string, unknown> | null = null;
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }

  return (data ?? {}) as T;
}

export async function registerUser(input: {
  email: string;
  password: string;
  name?: string;
}): Promise<{ token: string; user: AuthUser }> {
  return apiRequest<{ token: string; user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<{ token: string; user: AuthUser }> {
  return apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function fetchCurrentUser(token: string): Promise<{ user: AuthUser }> {
  return apiRequest<{ user: AuthUser }>('/api/auth/me', { method: 'GET' }, token);
}

export async function pullCloudState(
  token: string
): Promise<{ payload: Partial<QuickfireState> | null; updatedAt: string | null }> {
  return apiRequest<{ payload: Partial<QuickfireState> | null; updatedAt: string | null }>(
    '/api/sync',
    { method: 'GET' },
    token
  );
}

export async function pushCloudState(
  token: string,
  payload: QuickfireState,
  updatedAt: string
): Promise<{ ok: boolean; updatedAt: string }> {
  return apiRequest<{ ok: boolean; updatedAt: string }>(
    '/api/sync',
    {
      method: 'PUT',
      body: JSON.stringify({ payload, updatedAt }),
    },
    token
  );
}
