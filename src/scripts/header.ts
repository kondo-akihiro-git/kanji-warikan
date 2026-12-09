import { maybeIn } from './common';
// ヘッダーのログイン状態表示(日本語ページのみ)。メールなどの個人情報は表示しない
const link = document.getElementById('nav-me');
async function refresh(known?: boolean) {
  if (!link) return;
  let on = known;
  if (on === undefined) {
    try {
      if (!maybeIn()) on = false;
      else {
        const r = await fetch('/api/me', { credentials: 'same-origin' });
        on = r.ok && !!((await r.json()) as { email?: string | null }).email;
      }
    } catch {
      on = false;
    }
  }
  link.classList.toggle('in', on);
  link.setAttribute('aria-label', on ? 'マイページ(ログイン中)' : 'マイページ(ログインしていません)');
  const b = link.querySelector('.badge');
  if (b) b.textContent = on ? 'ログイン中' : '';
}
void refresh();
window.addEventListener('kw-auth', (e) => void refresh((e as CustomEvent<boolean>).detail));
