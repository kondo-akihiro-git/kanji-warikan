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
/** ログイン中の目印Cookie(kw_in=1)があるか。なければ /api/me を呼ばない */
export const maybeIn = () => document.cookie.split('; ').includes('kw_in=1');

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
  too_many: '回数が多すぎます。しばらく待ってから、もう一度お試しください', invalid: '入力を確認してください', forbidden: '通信がうまくいきませんでした。ページを開き直してください',
  invalid_token: 'このリンクは使えないか、期限が切れています。もう一度「パスワードをお忘れの方」から申し込んでください', mail_disabled: '現在メール送信は利用できません',
  invalid_verify: 'このリンクは使えないか、期限が切れています。マイページから同じメールアドレスとパスワードでログインすると、確認メールを送り直します',
  unverified: 'メールアドレスの確認がまだです。確認メールを送りました。メールのリンクを開くと登録が完了します(届かない場合は迷惑メールもご確認ください)',
};
export const fmtDate = (sec: number | null | undefined) => {
  if (!sec) return '—';
  const d = new Date(sec * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// パスワード欄に「表示/非表示」ボタンを付ける
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.5 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function addPwToggles() {
  document.querySelectorAll<HTMLInputElement>('input[type=password]').forEach((inp) => {
    if (inp.parentElement?.classList.contains('pw')) return;
    const wrap = document.createElement('span');
    wrap.className = 'pw';
    inp.replaceWith(wrap);
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'パスワードを表示');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = EYE;
    b.addEventListener('click', () => {
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      b.setAttribute('aria-label', show ? 'パスワードを隠す' : 'パスワードを表示');
      b.setAttribute('aria-pressed', String(show));
      b.innerHTML = show ? EYE_OFF : EYE;
    });
    wrap.append(inp, b);
  });
}
addPwToggles();

/** 読み込み中のくるくるを消して、ページの中身をいっぺんに見せる(マイページ・管理画面) */
export function ready() {
  document.querySelectorAll('[data-loading]').forEach((e) => e.removeAttribute('data-loading'));
}
