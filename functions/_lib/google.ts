import type { Env } from './types';

/** Googleログインが使えるか(Cloudflareのシークレットに GOOGLE_CLIENT_ID と GOOGLE_CLIENT_SECRET があるとき) */
export const googleEnabled = (env: Env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
export const OAUTH_COOKIE = 'kw_oauth';
export const redirectUri = (req: Request) => `${new URL(req.url).origin}/api/auth/google/callback`;

const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export async function pkceChallenge(verifier: string): Promise<string> {
  return b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
}

/** Googleのトークン窓口から直接(HTTPSで)受け取ったIDトークンの中身を確認する */
export function checkIdToken(idToken: string, clientId: string, now = Math.floor(Date.now() / 1000)): { email: string } | null {
  const part = idToken.split('.')[1];
  if (!part) return null;
  let p: { aud?: unknown; iss?: unknown; exp?: unknown; email?: unknown; email_verified?: unknown };
  try {
    p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0))));
  } catch {
    return null;
  }
  if (p.aud !== clientId) return null;
  if (p.iss !== 'https://accounts.google.com' && p.iss !== 'accounts.google.com') return null;
  if (typeof p.exp !== 'number' || p.exp < now) return null;
  if (p.email_verified !== true || typeof p.email !== 'string') return null; // Googleが確認済みのメールのみ
  return { email: p.email };
}
