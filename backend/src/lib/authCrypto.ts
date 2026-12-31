import crypto from 'node:crypto';

const SCRYPT_KEY_LEN = 64;

/**
 * Hashes a plaintext password using scrypt with a unique 16-byte random salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LEN).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

/**
 * Verifies a password against a stored scrypt hash using timing-safe comparison.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const salt = parts[1]!;
  const expectedHex = parts[2]!;
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LEN);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export interface JwtClaims {
  sub: string;
  role: 'admin' | 'team_head';
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

/**
 * Signs a minimal HS256 JWT without third-party dependencies.
 */
export function signJwt(
  payload: { sub: string; role: 'admin' | 'team_head' },
  secret: string,
  expiresInSeconds: number
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(
    JSON.stringify({
      sub: payload.sub,
      role: payload.role,
      iat: nowSec,
      exp: nowSec + expiresInSeconds,
    })
  );
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

/**
 * Verifies an HS256 JWT signature and expiration timestamp.
 */
export function verifyJwt(token: string, secret: string): JwtClaims | null {
  const segments = token.split('.');
  if (segments.length !== 3) return null;
  const [header, body, sig] = segments;
  if (!header || !body || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsedHeader = JSON.parse(base64UrlDecode(header)) as { alg?: string };
    if (parsedHeader.alg !== 'HS256') return null;

    const claims = JSON.parse(base64UrlDecode(body)) as Partial<JwtClaims>;
    if (
      typeof claims.sub !== 'string' ||
      (claims.role !== 'admin' && claims.role !== 'team_head') ||
      typeof claims.exp !== 'number' ||
      typeof claims.iat !== 'number'
    ) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (claims.exp <= nowSec) return null;

    return claims as JwtClaims;
  } catch {
    return null;
  }
}
