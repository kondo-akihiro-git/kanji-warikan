export const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
export const yen = (n: number) => '¥' + Math.round(n).toLocaleString('en-US');
type Child = Node | string;
export function h(tag: string, cls = '', ...kids: Child[]): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...kids);
  return e;
}
export interface ApiRes<T = Record<string, unknown>> { ok: boolean; status: number; body: T }
export async function api<T = Record<string, unknown>>(method: string, path: string, data?: unknown): Promise<ApiRes<T>> {
  const r = await fetch(path, {
    method, credentials: 'same-origin',
    headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  let body = {} as T;
  try { body = await r.json(); } catch { /* 空 */ }
  return { ok: r.ok, status: r.status, body };
}
export const ERR: Record<string, string> = {
  invalid_email: 'メールアドレスの形式が正しくありません', invalid_password: 'パスワードは8文字以上128文字以内です',
  email_taken: 'このメールアドレスは登録済みです', bad_credentials: 'メールアドレスまたはパスワードが違います',
  too_many: '試行回数が多すぎます。しばらくしてからお試しください', invalid: '入力を確認してください', forbidden: '通信エラーです',
  invalid_token: 'リンクが無効か、期限切れです。もう一度再設定をお申し込みください', mail_disabled: '現在メール送信は利用できません',
};
export const fmtDate = (sec: number | null | undefined) => {
  if (!sec) return '—';
  const d = new Date(sec * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
