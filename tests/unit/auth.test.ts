import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword, randomToken, sha256Hex } from '../../functions/_lib/crypto';
import { normEmail, okPassword, parseEvent } from '../../functions/_lib/validate';
import { cookieOf, sameOrigin } from '../../functions/_lib/http';

describe('crypto', () => {
  it('ハッシュ化と検証(同じ入力でも毎回異なるハッシュ)', async () => {
    const a = await hashPassword('correct horse');
    const b = await hashPassword('correct horse');
    expect(a).not.toBe(b);
    expect(a).not.toContain('correct horse');
    expect(await verifyPassword('correct horse', a)).toBe(true);
    expect(await verifyPassword('wrong', a)).toBe(false);
    expect(await verifyPassword('x', 'broken')).toBe(false);
  });
  it('トークンは十分な長さでハッシュは64桁hex', async () => {
    expect(randomToken()).toMatch(/^[0-9a-f]{64}$/);
    expect(await sha256Hex('a')).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('validate', () => {
  it('メール・パスワード', () => {
    expect(normEmail(' A@B.com ')).toBe('a@b.com');
    expect(normEmail('nope')).toBeNull();
    expect(normEmail(123)).toBeNull();
    for (const bad of ['<script>@x.com', 'a"b@x.com', "a'b@x.com", 'a@b@c.com', 'a@x', 'a@.com', 'a@x..com', 'a\n@x.com', 'a,b@x.com', '@x.com', `${'a'.repeat(65)}@x.com`]) expect(normEmail(bad)).toBeNull();
    for (const ok of ['taro.yamada+kanji@example.co.jp', 'a_b-c@sub.example.com']) expect(normEmail(ok)).toBe(ok);
    expect(okPassword('1234567')).toBe(false);
    expect(okPassword('12345678')).toBe(true);
    expect(okPassword('x'.repeat(129))).toBe(false);
  });
  it('イベントは金額をサーバーで再計算する', () => {
    const e = parseEvent({ name: ' 忘年会 ', date: '2026-12-07', guestPrice: 1, input: { expense: 30000, people: 10, organizers: 1, discount: 100, profitMode: 'total', profit: 3000, unit: 100 } });
    expect(e?.guestPrice).toBe(3700);
    expect(e?.name).toBe('忘年会');
    expect(parseEvent({ name: '', date: '2026-12-07', input: {} })).toBeNull();
    expect(parseEvent({ name: 'a', date: '2026-13-45', input: { expense: 1000, people: 4, organizers: 1, discount: 0, profitMode: 'total', profit: 0 } })).toBeNull();
    expect(parseEvent({ name: 'a', date: '2026-12-07', input: { expense: -1, people: 4, organizers: 1, discount: 0, profitMode: 'total', profit: 0 } })).toBeNull();
  });
});

describe('http', () => {
  it('同一オリジン判定', () => {
    const r = (o?: string) => new Request('https://x.example/api', { method: 'POST', headers: o ? { Origin: o } : {} });
    expect(sameOrigin(r('https://x.example'))).toBe(true);
    expect(sameOrigin(r('https://evil.example'))).toBe(false);
    expect(sameOrigin(r())).toBe(false);
  });
  it('Cookie解析', () => {
    expect(cookieOf(new Request('https://x', { headers: { Cookie: 'a=1; kw_session=abc=; b=2' } }), 'kw_session')).toBe('abc=');
  });
});
