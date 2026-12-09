import type { Handler } from '../../../_lib/types';
import { randomToken } from '../../../_lib/crypto';
import { googleEnabled, OAUTH_COOKIE, pkceChallenge, redirectUri } from '../../../_lib/google';

/** 「Googleでログイン」: Googleの画面へ移動する。なりすまし防止の合言葉(state)とPKCEを短時間Cookieに保存 */
export const onRequestGet: Handler = async (c) => {
  if (!googleEnabled(c.env)) return Response.redirect(new URL('/account/?e=google_off', c.request.url).toString(), 302);
  const state = randomToken();
  const verifier = randomToken();
  const u = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  u.search = new URLSearchParams({
    client_id: c.env.GOOGLE_CLIENT_ID!, redirect_uri: redirectUri(c.request), response_type: 'code', scope: 'openid email',
    state, code_challenge: await pkceChallenge(verifier), code_challenge_method: 'S256', prompt: 'select_account',
  }).toString();
  return new Response(null, { status: 302, headers: {
    Location: u.toString(), 'Cache-Control': 'no-store',
    'Set-Cookie': `${OAUTH_COOKIE}=${state}.${verifier}; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  } });
};
