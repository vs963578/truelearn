import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 10;
const USERNAME_PATTERN = /^[a-zA-Z0-9._@-]{3,64}$/;

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 32
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface ClaimedAdminCredential {
  username: string;
  salt: string;
  passwordHashHex: string;
  claimedAt: number;
}

interface ActiveSession {
  sid: string;
  username: string;
  expiresAt: number;
}

interface RateLimitEntry {
  failures: number;
  resetAt: number;
}

let claimedCredential: ClaimedAdminCredential | null = null;
const activeSessions = new Map<string, ActiveSession>();
const loginFailuresByIp = new Map<string, RateLimitEntry>();

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const username =
    process.env.ADMIN_USERNAME?.trim() ||
    process.env.DJANGO_ADMIN_USER?.trim() ||
    '';
  const password =
    process.env.ADMIN_PASSWORD?.trim() ||
    process.env.DJANGO_ADMIN_PASSWORD?.trim() ||
    '';
  if (!username || !password) return null;
  return { username, password };
}

function getAuthMode(): 'env' | 'claimed' | 'unconfigured' {
  if (getEnvAdminCredentials()) return 'env';
  if (claimedCredential) return 'claimed';
  return 'unconfigured';
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function hashPasswordWithScrypt(password: string, salt: string): Buffer {
  return crypto.scryptSync(password, salt, 64);
}

function verifyScryptPassword(password: string, salt: string, expectedHex: string): boolean {
  const derived = hashPasswordWithScrypt(password, salt);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signTokenPayload(payloadBase64: string): string {
  return crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payloadBase64)
    .digest('base64url');
}

function issueSessionToken(username: string): string {
  const sid = crypto.randomBytes(24).toString('base64url');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  activeSessions.set(sid, { sid, username, expiresAt });

  const payload = Buffer.from(
    JSON.stringify({ sid, username, exp: expiresAt }),
    'utf8',
  ).toString('base64url');
  const signature = signTokenPayload(payload);
  return `${payload}.${signature}`;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function verifySessionToken(token: string | null): ActiveSession | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadBase64, providedSig] = parts;
  if (!payloadBase64 || !providedSig) return null;

  const expectedSig = signTokenPayload(payloadBase64);
  if (!constantTimeStringEqual(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadBase64, 'base64url').toString('utf8'),
    ) as { sid?: unknown; username?: unknown; exp?: unknown };

    if (
      typeof parsed.sid !== 'string' ||
      typeof parsed.username !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }

    if (Date.now() > parsed.exp) {
      activeSessions.delete(parsed.sid);
      return null;
    }

    const session = activeSessions.get(parsed.sid);
    if (!session || Date.now() > session.expiresAt) {
      activeSessions.delete(parsed.sid);
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const entry = loginFailuresByIp.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    loginFailuresByIp.delete(ip);
    return false;
  }
  return entry.failures >= RATE_LIMIT_MAX_ATTEMPTS;
}

function recordLoginFailure(ip: string): void {
  const now = Date.now();
  const entry = loginFailuresByIp.get(ip);
  if (!entry || now > entry.resetAt) {
    loginFailuresByIp.set(ip, { failures: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.failures += 1;
  }
}

function clearLoginFailures(ip: string): void {
  loginFailuresByIp.delete(ip);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '16kb' }));

  // Prevent browser/proxy caching on all admin auth API responses
  app.use('/api/admin/auth', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/admin/auth/status', (req: Request, res: Response) => {
    const mode = getAuthMode();
    const session = verifySessionToken(extractBearerToken(req));
    res.json({
      mode,
      configured: mode !== 'unconfigured',
      authenticated: Boolean(session),
      username: session?.username ?? null,
    });
  });

  app.post('/api/admin/auth/setup', (req: Request, res: Response) => {
    if (getAuthMode() !== 'unconfigured') {
      res.status(409).json({
        error: 'Admin credentials are already configured. Please sign in with your User ID and password.',
      });
      return;
    }

    const body = (req.body ?? {}) as {
      username?: unknown;
      password?: unknown;
      confirmPassword?: unknown;
    };

    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    if (!USERNAME_PATTERN.test(username)) {
      res.status(400).json({
        error: 'Username must be 3 to 64 characters and use letters, numbers, or . _ @ - only.',
      });
      return;
    }

    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Password must be between 8 and 128 characters long.',
      });
      return;
    }

    if (password !== confirmPassword) {
      res.status(400).json({
        error: 'The two password fields did not match.',
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hashHex = hashPasswordWithScrypt(password, salt).toString('hex');

    claimedCredential = {
      username,
      salt,
      passwordHashHex: hashHex,
      claimedAt: Date.now(),
    };

    const token = issueSessionToken(username);
    res.status(201).json({
      token,
      username,
      mode: 'claimed',
    });
  });

  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: 'Too many failed login attempts. Please wait 15 minutes and try again.',
      });
      return;
    }

    const mode = getAuthMode();
    if (mode === 'unconfigured') {
      res.status(409).json({
        error: 'No admin account has been created yet. Complete the first-run setup form.',
      });
      return;
    }

    const body = (req.body ?? {}) as { username?: unknown; password?: unknown };
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password || username.length > 64 || password.length > 128) {
      recordLoginFailure(ip);
      res.status(401).json({
        error:
          'Please enter the correct username and password for a staff account. Note that both fields may be case-sensitive.',
      });
      return;
    }

    let valid = false;
    let matchedUsername = username;

    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      const userOk = constantTimeStringEqual(username, envCreds.username);
      const passOk = constantTimeStringEqual(password, envCreds.password);
      valid = userOk && passOk;
      matchedUsername = envCreds.username;
    } else if (claimedCredential) {
      const userOk = constantTimeStringEqual(username, claimedCredential.username);
      const passOk = verifyScryptPassword(
        password,
        claimedCredential.salt,
        claimedCredential.passwordHashHex,
      );
      valid = userOk && passOk;
      matchedUsername = claimedCredential.username;
    }

    if (!valid) {
      recordLoginFailure(ip);
      res.status(401).json({
        error:
          'Please enter the correct username and password for a staff account. Note that both fields may be case-sensitive.',
      });
      return;
    }

    clearLoginFailures(ip);
    const token = issueSessionToken(matchedUsername);
    res.json({
      token,
      username: matchedUsername,
      mode,
    });
  });

  app.post('/api/admin/auth/logout', (req: Request, res: Response) => {
    const session = verifySessionToken(extractBearerToken(req));
    if (session) {
      activeSessions.delete(session.sid);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/auth/change-password', (req: Request, res: Response) => {
    const session = verifySessionToken(extractBearerToken(req));
    if (!session) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    if (getEnvAdminCredentials()) {
      res.status(403).json({
        error:
          'Admin credentials are managed via environment secrets (ADMIN_USERNAME / ADMIN_PASSWORD). Update them in Settings -> Secrets.',
      });
      return;
    }

    if (!claimedCredential) {
      res.status(409).json({ error: 'No locally claimed admin account exists.' });
      return;
    }

    const body = (req.body ?? {}) as {
      currentPassword?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };

    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
    const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    if (
      !verifyScryptPassword(
        currentPassword,
        claimedCredential.salt,
        claimedCredential.passwordHashHex,
      )
    ) {
      res.status(400).json({ error: 'Your old password was entered incorrectly.' });
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters long.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      res.status(400).json({ error: 'The two new password fields did not match.' });
      return;
    }

    const nextSalt = crypto.randomBytes(16).toString('hex');
    const nextHashHex = hashPasswordWithScrypt(newPassword, nextSalt).toString('hex');
    claimedCredential = {
      ...claimedCredential,
      salt: nextSalt,
      passwordHashHex: nextHashHex,
    };

    res.json({ ok: true });
  });

  // Frontend mounting: Vite middleware in development, static dist in production
  const distDir = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudiesCorner server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
