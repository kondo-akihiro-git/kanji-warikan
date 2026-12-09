// 使い方ページ: 画面の該当箇所を赤枠で強調し、すぐ横に吹き出しで「手順n」の説明を出す(前へ/次へで切替)
const root = document.getElementById('guide')!;
const wrap = document.getElementById('demo-wrap')!;
const texts: string[] = JSON.parse(root.dataset.pins || '[]');
const done: string = root.dataset.done || '';
const targets = [...wrap.querySelectorAll<HTMLElement>('[data-gstep]')].sort((a, b) => Number(a.dataset.gstep) - Number(b.dataset.gstep));
const bubble = document.createElement('div');
bubble.className = 'bubble';
bubble.setAttribute('role', 'status');
bubble.innerHTML = '<div class="bub-head"><b class="bub-n"></b></div><p></p><div class="bub-nav"><button type="button" class="prev" data-d="-1">◀ 前へ</button><span class="bub-done"></span><button type="button" class="next" data-d="1">次へ ▶</button></div>';
wrap.append(bubble);
const navText: string[] | null = JSON.parse(root.dataset.nav || 'null');
const L = navText ?? ({ ja: ['手順', '◀ 前へ', '次へ ▶'], en: ['Step ', '◀ Back', 'Next ▶'], ko: ['단계 ', '◀ 이전', '다음 ▶'], zh: ['步骤', '◀ 上一步', '下一步 ▶'] } as Record<string, string[]>)[document.documentElement.lang.slice(0, 2)] ?? ['手順', '◀ 前へ', '次へ ▶'];
bubble.querySelector('.prev')!.textContent = L[1]!;
bubble.querySelector('.next')!.textContent = L[2]!;
const prev = bubble.querySelector<HTMLButtonElement>('.prev')!;
const next = bubble.querySelector<HTMLButtonElement>('.next')!;
let cur = 0;

function show(n: number) {
  cur = Math.min(Math.max(n, 0), targets.length - 1);
  wrap.querySelectorAll('.hl').forEach((e) => e.classList.remove('hl'));
  const target = targets[cur]!;
  target.classList.add('hl');
  bubble.querySelector('.bub-n')!.textContent = `${L[0]}${cur + 1}`;
  bubble.querySelector('p')!.textContent = texts[cur] ?? '';
  // 最初は「前へ」なし、最後は「次へ」の代わりに完了を表示
  prev.style.visibility = cur === 0 ? 'hidden' : 'visible';
  const last = cur === targets.length - 1;
  next.hidden = last;
  bubble.querySelector<HTMLElement>('.bub-done')!.textContent = last ? done : '';
  // 位置: 対象が画面の上半分なら下に、下半分なら上に吹き出しを出す。矢印は対象の中央を指す
  const w = wrap.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const below = t.top - w.top + t.height / 2 < w.height / 2;
  bubble.classList.toggle('up', !below);
  bubble.style.top = below ? `${t.bottom - w.top + 12}px` : '';
  bubble.style.bottom = below ? '' : `${w.bottom - t.top + 12}px`;
  const ax = Math.min(Math.max(t.left - w.left + t.width / 2, 24), w.width - 24);
  bubble.style.setProperty('--ax', `${ax}px`);
}
prev.addEventListener('click', () => show(cur - 1));
next.addEventListener('click', () => show(cur + 1));
window.addEventListener('resize', () => show(cur));
// 見本の入力欄は操作できないようにし、囲んだ場所をクリック(Enter)するとその手順を表示する
wrap.querySelectorAll<HTMLElement>('#calc input, #calc select, #calc button').forEach((c) => {
  c.tabIndex = -1;
  if (c instanceof HTMLInputElement) c.readOnly = true;
});
wrap.querySelector('#f')?.addEventListener('submit', (e) => e.preventDefault());
targets.forEach((t, i) => {
  t.tabIndex = 0;
  t.setAttribute('role', 'button');
  t.setAttribute('aria-label', `${L[0]}${i + 1}`);
  t.addEventListener('click', (e) => { e.preventDefault(); show(i); });
  t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); } });
});
show(0);
