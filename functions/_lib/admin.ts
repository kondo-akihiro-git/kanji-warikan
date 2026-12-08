import type { Ctx } from './types';
import { currentUser, fail } from './http';

export const isAdminEmail = (adminEmails: string | undefined, email: string) =>
  (adminEmails ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());

/** 管理者のみ許可。失敗時は Response を返す */
export async function requireAdmin(c: Pick<Ctx, 'request' | 'env'>): Promise<{ id: string; email: string } | Response> {
  const u = await currentUser(c);
  if (!u) return fail(401, 'unauthorized');
  if (!isAdminEmail(c.env.ADMIN_EMAILS, u.email)) return fail(403, 'forbidden');
  return u;
}
