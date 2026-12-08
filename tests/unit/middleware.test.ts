import { describe, expect, it } from 'vitest';
import { onRequest } from '../../functions/api/_middleware';

function ctx(next: () => Promise<Response>, path = '/api/events/0123456789abcdef01234567') {
  const rows: unknown[][] = [];
  const waits: Promise<unknown>[] = [];
  const db = { prepare: () => ({ bind: (...v: unknown[]) => ({ run: async () => { rows.push(v); return { success: true }; } }) }) };
  return { rows, waits, c: { request: new Request(`https://x.test${path}`, { method: 'PATCH' }), env: { DB: db } as never, next, waitUntil: (p: Promise<unknown>) => waits.push(p) } };
}

describe('APIの記録(middleware)', () => {
  it('想定外の例外は内部の詳細を返さず500にし、記録には残す。IDは伏せる', async () => {
    const { c, rows, waits } = ctx(async () => { throw new TypeError('secret detail'); });
    const r = await onRequest(c);
    expect(r.status).toBe(500);
    expect(await r.text()).not.toContain('secret');
    await Promise.all(waits);
    expect(rows[0]![1]).toBe('PATCH');
    expect(rows[0]![2]).toBe('/api/events/:id');
    expect(rows[0]![3]).toBe(500);
    expect(String(rows[0]![6])).toContain('TypeError');
  });
  it('正常な応答はそのまま返す', async () => {
    const { c, rows, waits } = ctx(async () => new Response('{}', { status: 201 }));
    expect((await onRequest(c)).status).toBe(201);
    await Promise.all(waits);
    expect(rows[0]![3]).toBe(201);
    expect(rows[0]![6]).toBeNull();
  });
});
