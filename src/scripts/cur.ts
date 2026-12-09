// ヘッダーの通貨切替。選んだ通貨はこの端末に保存し、計算機へ kw-cur イベントで知らせる
import { CUR_KEY, getCur, isCur, sym, type Cur } from '../features/calculator/currency';

const lang = document.documentElement.dataset.l ?? 'ja';
const menu = document.getElementById('lang-menu') as HTMLDetailsElement | null;
function paint(c: Cur) {
  const now = document.getElementById('cur-now');
  if (now) now.textContent = sym(c, lang);
  document.querySelectorAll<HTMLElement>('[data-cur]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cur === c)));
}
paint(getCur(lang));
document.querySelectorAll<HTMLButtonElement>('[data-cur]').forEach((b) =>
  b.addEventListener('click', () => {
    const c = b.dataset.cur;
    if (!isCur(c)) return;
    try { localStorage.setItem(CUR_KEY, c); } catch { /* 保存できなくても今の画面には反映 */ }
    if (menu) menu.open = false;
    window.dispatchEvent(new CustomEvent<Cur>('kw-cur', { detail: c }));
  }),
);
window.addEventListener('kw-cur', (e) => paint((e as CustomEvent<Cur>).detail));
