/**
 * Quickfire — Cloudflare Worker API + Static Assets Handler
 * Edge-compatible: uses native Web Crypto API (crypto.subtle) only — zero Node dependencies.
 */

interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<D1Result>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  JWT_SECRET?: string;
}

interface UserRow {
  id: string;
  email: string;
  name: string | null;
  password_hash: string;
  salt: string;
  created_at: string;
}

interface StateRow {
  user_id: string;
  payload_json: string;
  updated_at: string;
}

interface JwtPayload {
  sub: string;
  email: string;
  name: string | null;
  iat: number;
  exp: number;
}

interface PublicUser {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
}

const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BITS = 256;
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const MAX_SYNC_PAYLOAD_BYTES = 2 * 1024 * 1024; // 2 MB safety cap

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

async function hashPassword(password: string, saltBytes: Uint8Array): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(saltBytes),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    HASH_BITS
  );
  return bytesToBase64Url(new Uint8Array(derived));
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function signJwt(payload: JwtPayload, secret: string): Promise<string> {
  const headerB64 = bytesToBase64Url(textEncoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const payloadB64 = bytesToBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const signingInput = `${headerB64}.${payloadB64}`;
  const key = await getHmacKey(secret);
  const signature = await crypto.subtle.sign('HMAC', key, textEncoder.encode(signingInput));
  return `${signingInput}.${bytesToBase64Url(new Uint8Array(signature))}`;
}

async function verifyJwt(token: string, secret: string): Promise<JwtPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  try {
    const signingInput = `${headerB64}.${payloadB64}`;
    const key = await getHmacKey(secret);
    const expectedSig = new Uint8Array(
      await crypto.subtle.sign('HMAC', key, textEncoder.encode(signingInput))
    );
    const providedSig = base64UrlToBytes(sigB64);
    if (!timingSafeEqual(expectedSig, providedSig)) return null;

    const header = JSON.parse(textDecoder.decode(base64UrlToBytes(headerB64))) as { alg?: string };
    if (header.alg !== 'HS256') return null;

    const payload = JSON.parse(textDecoder.decode(base64UrlToBytes(payloadB64))) as JwtPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.email || typeof payload.exp !== 'number' || payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function normalizeEmail(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function isValidEmail(email: string): boolean {
  return email.length >= 5 && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function toPublicUser(row: Pick<UserRow, 'id' | 'email' | 'name' | 'created_at'>): PublicUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    createdAt: row.created_at,
  };
}

function extractBearerToken(request: Request): string | null {
  const header = request.headers.get('Authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

async function readJsonBody<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

async function requireAuth(request: Request, env: Env): Promise<{ user: UserRow } | { error: Response }> {
  if (!env.JWT_SECRET) {
    return { error: jsonResponse({ error: 'Server auth secret is not configured.' }, 500) };
  }
  const token = extractBearerToken(request);
  if (!token) {
    return { error: jsonResponse({ error: 'Missing Authorization token.' }, 401) };
  }
  const claims = await verifyJwt(token, env.JWT_SECRET);
  if (!claims) {
    return { error: jsonResponse({ error: 'Session expired or invalid. Please sign in again.' }, 401) };
  }
  const user = await env.DB.prepare(
    'SELECT id, email, name, password_hash, salt, created_at FROM quickfire_users WHERE id = ?'
  )
    .bind(claims.sub)
    .first<UserRow>();

  if (!user) {
    return { error: jsonResponse({ error: 'Account not found. Please sign in again.' }, 401) };
  }
  return { user };
}

async function handleRegister(request: Request, env: Env): Promise<Response> {
  if (!env.JWT_SECRET) {
    return jsonResponse({ error: 'Server auth secret (JWT_SECRET) is not configured.' }, 500);
  }
  const body = await readJsonBody<{ email?: unknown; password?: unknown; name?: unknown }>(request);
  if (!body) {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  const rawName = typeof body.name === 'string' ? body.name.trim() : '';
  const name = rawName ? rawName.slice(0, 80) : null;

  if (!isValidEmail(email)) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
  }
  if (password.length < 8) {
    return jsonResponse({ error: 'Password must be at least 8 characters long.' }, 400);
  }
  if (password.length > 128) {
    return jsonResponse({ error: 'Password is too long.' }, 400);
  }

  const existing = await env.DB.prepare('SELECT id FROM quickfire_users WHERE email = ?')
    .bind(email)
    .first<{ id: string }>();

  if (existing) {
    return jsonResponse({ error: 'An account with this email already exists. Try signing in.' }, 409);
  }

  const saltBytes = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const saltB64 = bytesToBase64Url(saltBytes);
  const passwordHash = await hashPassword(password, saltBytes);
  const userId = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await env.DB.prepare(
    'INSERT INTO quickfire_users (id, email, name, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(userId, email, name, passwordHash, saltB64, createdAt)
    .run();

  const now = Math.floor(Date.now() / 1000);
  const token = await signJwt(
    { sub: userId, email, name, iat: now, exp: now + TOKEN_TTL_SECONDS },
    env.JWT_SECRET
  );

  return jsonResponse(
    {
      token,
      user: { id: userId, email, name, createdAt } satisfies PublicUser,
    },
    201
  );
}

async function handleLogin(request: Request, env: Env): Promise<Response> {
  if (!env.JWT_SECRET) {
    return jsonResponse({ error: 'Server auth secret (JWT_SECRET) is not configured.' }, 500);
  }
  const body = await readJsonBody<{ email?: unknown; password?: unknown }>(request);
  if (!body) {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!isValidEmail(email) || !password) {
    return jsonResponse({ error: 'Please enter your email and password.' }, 400);
  }

  const user = await env.DB.prepare(
    'SELECT id, email, name, password_hash, salt, created_at FROM quickfire_users WHERE email = ?'
  )
    .bind(email)
    .first<UserRow>();

  if (!user) {
    return jsonResponse({ error: 'Incorrect email or password.' }, 401);
  }

  const saltBytes = base64UrlToBytes(user.salt);
  const computedHash = await hashPassword(password, saltBytes);
  const match = timingSafeEqual(
    base64UrlToBytes(computedHash),
    base64UrlToBytes(user.password_hash)
  );

  if (!match) {
    return jsonResponse({ error: 'Incorrect email or password.' }, 401);
  }

  const now = Math.floor(Date.now() / 1000);
  const token = await signJwt(
    { sub: user.id, email: user.email, name: user.name, iat: now, exp: now + TOKEN_TTL_SECONDS },
    env.JWT_SECRET
  );

  return jsonResponse({
    token,
    user: toPublicUser(user),
  });
}

async function handleMe(request: Request, env: Env): Promise<Response> {
  const auth = await requireAuth(request, env);
  if ('error' in auth) return auth.error;
  return jsonResponse({ user: toPublicUser(auth.user) });
}

async function handleGetSync(request: Request, env: Env): Promise<Response> {
  const auth = await requireAuth(request, env);
  if ('error' in auth) return auth.error;

  const row = await env.DB.prepare(
    'SELECT user_id, payload_json, updated_at FROM quickfire_state WHERE user_id = ?'
  )
    .bind(auth.user.id)
    .first<StateRow>();

  if (!row) {
    return jsonResponse({ payload: null, updatedAt: null });
  }

  try {
    const payload = JSON.parse(row.payload_json) as unknown;
    return jsonResponse({ payload, updatedAt: row.updated_at });
  } catch {
    return jsonResponse({ payload: null, updatedAt: null });
  }
}

async function handlePutSync(request: Request, env: Env): Promise<Response> {
  const auth = await requireAuth(request, env);
  if ('error' in auth) return auth.error;

  const rawLength = Number(request.headers.get('Content-Length') || '0');
  if (rawLength > MAX_SYNC_PAYLOAD_BYTES) {
    return jsonResponse({ error: 'Sync payload exceeds maximum allowed size.' }, 413);
  }

  const body = await readJsonBody<{ payload?: unknown; updatedAt?: unknown }>(request);
  if (!body || !body.payload || typeof body.payload !== 'object' || Array.isArray(body.payload)) {
    return jsonResponse({ error: 'Invalid sync payload.' }, 400);
  }

  const payloadJson = JSON.stringify(body.payload);
  if (textEncoder.encode(payloadJson).byteLength > MAX_SYNC_PAYLOAD_BYTES) {
    return jsonResponse({ error: 'Sync payload exceeds maximum allowed size.' }, 413);
  }

  const updatedAt =
    typeof body.updatedAt === 'string' && !Number.isNaN(Date.parse(body.updatedAt))
      ? new Date(body.updatedAt).toISOString()
      : new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO quickfire_state (user_id, payload_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       payload_json = excluded.payload_json,
       updated_at = excluded.updated_at`
  )
    .bind(auth.user.id, payloadJson, updatedAt)
    .run();

  return jsonResponse({ ok: true, updatedAt });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname.startsWith('/api/')) {
      try {
        if (pathname === '/api/auth/register') {
          if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);
          return await handleRegister(request, env);
        }
        if (pathname === '/api/auth/login') {
          if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);
          return await handleLogin(request, env);
        }
        if (pathname === '/api/auth/me') {
          if (request.method !== 'GET') return jsonResponse({ error: 'Method not allowed.' }, 405);
          return await handleMe(request, env);
        }
        if (pathname === '/api/sync') {
          if (request.method === 'GET') return await handleGetSync(request, env);
          if (request.method === 'PUT') return await handlePutSync(request, env);
          return jsonResponse({ error: 'Method not allowed.' }, 405);
        }
        return jsonResponse({ error: 'API route not found.' }, 404);
      } catch (err) {
        console.error('Worker API error:', pathname, err);
        return jsonResponse({ error: 'Internal server error. Please try again.' }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
