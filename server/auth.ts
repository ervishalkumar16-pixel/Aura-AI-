import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { db, generateId } from './db.ts';

const COOKIE_NAME = 'aura_session';
const LOGOUT_FLAG = 'aura_logged_out';

function getFirebaseProjectId(): string {
  return (process.env.FIREBASE_PROJECT_ID || '').trim() || 'aura-ai-b4879';
}

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}
let certCache: CertCache | null = null;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && now < certCache.expiresAt) {
    return certCache.certs;
  }
  const resp = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
  if (!resp.ok) {
    throw new Error(`Failed to fetch Firebase public keys (${resp.status})`);
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cc = resp.headers.get('cache-control') || '';
  const match = cc.match(/max-age=(\d+)/i);
  const maxAgeMs = (match ? Number(match[1]) : 3600) * 1000;
  certCache = { certs, expiresAt: now + maxAgeMs };
  return certs;
}

function base64UrlToBuffer(b64u: string): Buffer {
  const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  return Buffer.from(b64 + pad, 'base64');
}

export interface DecodedFirebaseToken {
  sub: string;
  aud: string;
  iss: string;
  exp: number;
  iat: number;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export async function verifyFirebaseIdToken(token: string): Promise<DecodedFirebaseToken | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;

  try {
    const header = JSON.parse(base64UrlToBuffer(headerB64).toString('utf-8')) as { alg?: string; kid?: string };
    const payload = JSON.parse(base64UrlToBuffer(payloadB64).toString('utf-8')) as DecodedFirebaseToken;
    if (header.alg !== 'RS256' || !header.kid) return null;

    const projectId = getFirebaseProjectId();
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.aud !== projectId) return null;
    if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;
    if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 128) return null;
    if (!payload.exp || payload.exp <= nowSec) return null;
    if (!payload.iat || payload.iat > nowSec + 300) return null;

    let certs = await getFirebasePublicCerts();
    let pem = certs[header.kid];
    if (!pem) {
      certCache = null;
      certs = await getFirebasePublicCerts();
      pem = certs[header.kid];
    }
    if (!pem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const signature = base64UrlToBuffer(sigB64);
    const valid = verifier.verify(pem, signature);
    if (!valid) return null;

    return payload;
  } catch {
    return null;
  }
}

export function upsertFirebaseUserInDb(decoded: DecodedFirebaseToken): AuthUser | null {
  const uid = decoded.sub;
  const email = (decoded.email || `${uid}@aura.user`).trim().toLowerCase();
  const displayName = (decoded.name || email.split('@')[0] || 'AURA User').trim().slice(0, 100);
  const avatarUrl = (decoded.picture || '').slice(0, 65536);
  const isBootstrapAdmin = email === 'codewithsmile8045@gmail.com' && decoded.email_verified === true;
  const now = new Date().toISOString();

  const existingById = db.prepare('SELECT * FROM users WHERE id = ?').get(uid) as
    | (AuthUser & { password_hash?: string | null })
    | undefined;

  if (!existingById) {
    const existingByEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined;
    const safeEmail = existingByEmail && existingByEmail.id !== uid ? `${uid}+${email}` : email;
    const refCode = `AURA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, status, phone_code, phone, country, avatar_url, plan, referral_code, created_at)
       VALUES (?, ?, ?, NULL, ?, 'active', '+977', '', 'Nepal', ?, 'free', ?, ?)`
    ).run(uid, displayName, safeEmail, isBootstrapAdmin ? 'admin' : 'user', avatarUrl, refCode, now);

    db.prepare(`INSERT OR IGNORE INTO user_settings (user_id) VALUES (?)`).run(uid);
  } else {
    db.prepare(`INSERT OR IGNORE INTO user_settings (user_id) VALUES (?)`).run(uid);
    if (isBootstrapAdmin && existingById.role !== 'admin') {
      db.prepare(`UPDATE users SET role = 'admin' WHERE id = ?`).run(uid);
    }
  }

  const row = db
    .prepare(
      `SELECT id, name, email, role, status, phone_code, phone, country, avatar_url, plan,
              subscription_status, free_messages_allowed, free_messages_used, token_allowance, tokens_used,
              current_period_start, current_period_end, referral_code, created_at
       FROM users WHERE id = ?`
    )
    .get(uid) as AuthUser | undefined;

  if (!row || row.status !== 'active') return null;
  return row;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  status: string;
  phone_code: string;
  phone: string;
  country: string;
  avatar_url: string;
  plan: 'free' | 'starter' | 'basic' | 'pro' | 'premium';
  subscription_status: string;
  free_messages_allowed: number;
  free_messages_used: number;
  token_allowance: number | null;
  tokens_used: number;
  current_period_start?: string | null;
  current_period_end?: string | null;
  referral_code: string;
  created_at: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  sessionTokenHash?: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie || '';
  const out: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

export function setSessionCookie(res: Response, rawToken: string) {
  const maxAgeSec = 60 * 60 * 24 * 14;
  res.append(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(rawToken)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
  res.append(
    'Set-Cookie',
    `${LOGOUT_FLAG}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

export function clearSessionCookie(res: Response, markLoggedOut = true) {
  res.append(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
  if (markLoggedOut) {
    res.append(
      'Set-Cookie',
      `${LOGOUT_FLAG}=1; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.append(
      'Set-Cookie',
      `${LOGOUT_FLAG}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  }
}

export function createSessionForUser(userId: string, req: Request): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expires = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const ua = String(req.headers['user-agent'] || 'Web Browser').slice(0, 140);
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').slice(0, 64);

  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, device_info, ip, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(tokenHash, userId, ua, ip, now.toISOString(), expires.toISOString());

  return rawToken;
}

export async function getUserFromRequest(
  req: Request
): Promise<{ user: AuthUser | null; tokenHash?: string; loggedOutFlag?: boolean }> {
  const authHeader = req.headers.authorization;
  const cookies = parseCookies(req);
  let rawToken = '';

  if (authHeader && authHeader.startsWith('Bearer ')) {
    rawToken = authHeader.slice(7).trim();
    if (rawToken.split('.').length === 3) {
      const decoded = await verifyFirebaseIdToken(rawToken);
      if (decoded) {
        const fbUser = upsertFirebaseUserInDb(decoded);
        if (fbUser) return { user: fbUser };
      }
      return { user: null, loggedOutFlag: cookies[LOGOUT_FLAG] === '1' };
    }
  } else if (cookies[COOKIE_NAME]) {
    rawToken = cookies[COOKIE_NAME];
  }

  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    const row = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.role, u.status, u.phone_code, u.phone, u.country,
                u.avatar_url, u.plan, u.subscription_status, u.free_messages_allowed, u.free_messages_used,
                u.token_allowance, u.tokens_used, u.current_period_start, u.current_period_end,
                u.referral_code, u.created_at, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ?`
      )
      .get(tokenHash) as (AuthUser & { expires_at: string }) | undefined;

    if (row && new Date(row.expires_at).getTime() > Date.now() && row.status === 'active') {
      const { expires_at: _exp, ...user } = row;
      return { user, tokenHash };
    }
  }

  return { user: null, loggedOutFlag: cookies[LOGOUT_FLAG] === '1' };
}

function isSameOriginMutation(req: Request): boolean {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
  if (req.headers.authorization?.startsWith('Bearer ')) return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!origin || !host) return true;
  try {
    const originHost = new URL(origin).host;
    return originHost === String(host).split(',')[0].trim();
  } catch {
    return false;
  }
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!isSameOriginMutation(req)) {
    res.status(403).json({ error: 'Cross-origin mutation rejected.' });
    return;
  }
  const { user, tokenHash } = await getUserFromRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.user = user;
  req.sessionTokenHash = tokenHash;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return;
  }
  next();
}

export function getAdminClaimStatus(): {
  hasEnvPasscode: boolean;
  hasClaimedHash: boolean;
  requiresSetup: boolean;
} {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  const row = db.prepare(`SELECT value FROM app_config WHERE key = 'admin_passcode_hash'`).get() as
    | { value: string }
    | undefined;
  return {
    hasEnvPasscode: envPasscode.length > 0,
    hasClaimedHash: Boolean(row?.value),
    requiresSetup: envPasscode.length === 0 && !row?.value,
  };
}

export function verifyAdminPasscode(passcode: string): boolean {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode.length > 0) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPasscode);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const row = db.prepare(`SELECT value FROM app_config WHERE key = 'admin_passcode_hash'`).get() as
    | { value: string }
    | undefined;
  return verifyPassword(passcode, row?.value);
}

export function createUserAccount(params: {
  name: string;
  email: string;
  password: string;
  referralCodeUsed?: string;
}): AuthUser {
  const id = generateId('usr');
  const now = new Date().toISOString();
  const refCode = `AURA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const passwordHash = hashPassword(params.password);

  let referredBy: string | null = null;
  if (params.referralCodeUsed) {
    const referrer = db
      .prepare('SELECT id FROM users WHERE referral_code = ?')
      .get(params.referralCodeUsed.trim().toUpperCase()) as { id: string } | undefined;
    if (referrer) {
      referredBy = referrer.id;
    }
  }

  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, status, phone_code, phone, country, avatar_url, plan, referral_code, referred_by, created_at)
     VALUES (?, ?, ?, ?, 'user', 'active', '+977', '', 'Nepal', '', 'free', ?, ?, ?)`
  ).run(id, params.name.trim(), params.email.trim().toLowerCase(), passwordHash, refCode, referredBy, now);

  db.prepare(`INSERT INTO user_settings (user_id) VALUES (?)`).run(id);

  if (referredBy) {
    db.prepare(
      `INSERT INTO referrals (id, referrer_user_id, referred_user_id, referred_email, status, reward_tokens, created_at)
       VALUES (?, ?, ?, ?, 'verified', 25000, ?)`
    ).run(generateId('ref'), referredBy, id, params.email.trim().toLowerCase(), now);
  }

  return db
    .prepare(
      `SELECT id, name, email, role, status, phone_code, phone, country, avatar_url, plan,
              subscription_status, free_messages_allowed, free_messages_used, token_allowance, tokens_used,
              current_period_start, current_period_end, referral_code, created_at
       FROM users WHERE id = ?`
    )
    .get(id) as AuthUser;
}
