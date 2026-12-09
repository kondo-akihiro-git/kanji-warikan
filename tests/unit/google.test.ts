import { describe, expect, it } from 'vitest';
import { checkIdToken } from '../../functions/_lib/google';

const tok = (p: object) => `x.${btoa(JSON.stringify(p)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.sig`;
const ok = { aud: 'cid', iss: 'https://accounts.google.com', exp: 2000, email: 'a@example.com', email_verified: true };

describe('GoogleのIDトークン確認', () => {
  it('正しいもののみ通す', () => {
    expect(checkIdToken(tok(ok), 'cid', 1000)).toEqual({ email: 'a@example.com' });
    expect(checkIdToken(tok({ ...ok, aud: 'other' }), 'cid', 1000)).toBeNull();
    expect(checkIdToken(tok({ ...ok, iss: 'https://evil.example' }), 'cid', 1000)).toBeNull();
    expect(checkIdToken(tok({ ...ok, exp: 10 }), 'cid', 1000)).toBeNull();
    expect(checkIdToken(tok({ ...ok, email_verified: false }), 'cid', 1000)).toBeNull();
    expect(checkIdToken('garbage', 'cid', 1000)).toBeNull();
  });
});
