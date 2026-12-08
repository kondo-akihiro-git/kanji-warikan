// 使い方ページ: 画面の該当箇所を強調し、すぐ横に吹き出しで説明を出す(1つずつ。前へ/次へ・番号で切替)
const root = document.getElementById('guide')!;
const wrap = document.getElementById('demo-wrap')!;
const texts: string[] = JSON.parse(root.dataset.pins || '[]');
const pins = [...wrap.querySelectorAll<HTMLElement>('.pin')];
const bubble = document.createElement('div');
bubble.className = 'bubble';
bubble.setAttribute('role', 'status');
bubble.innerHTML = '<div class="bub-head"><b class="bub-n"></b><span class="bub-c"></span></div><p></p><div class="bub-nav"><button type="button" data-d="-1">◀ 前へ</button><button type="button" data-d="1">次へ ▶</button></div>';
wrap.append(bubble);
let cur = 0;

function show(n: number) {
  cur = (n + pins.length) % pins.length;
  wrap.querySelectorAll('.hl').forEach((e) => e.classList.remove('hl'));
  pins.forEach((p, i) => p.classList.toggle('cur', i === cur));
  const target = pins[cur]!.parentElement!;
  target.classList.add('hl');
  bubble.querySelector('.bub-n')!.textContent = String(cur + 1);
  bubble.querySelector('.bub-c')!.textContent = `${cur + 1} / ${pins.length}`;
  bubble.querySelector('p')!.textContent = texts[cur] ?? '';
  // 位置: 対象が画面の上半分なら下に、下半分なら上に吹き出しを出す。矢印は対象の中央を指す
  const w = wrap.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const mid = t.top - w.top + t.height / 2;
  const below = mid < w.height / 2;
  bubble.classList.toggle('up', !below);
  bubble.style.top = below ? `${t.bottom - w.top + 10}px` : '';
  bubble.style.bottom = below ? '' : `${w.bottom - t.top + 10}px`;
  const ax = Math.min(Math.max(t.left - w.left + t.width / 2, 24), w.width - 24);
  bubble.style.setProperty('--ax', `${ax}px`);
}
pins.forEach((p, i) => {
  p.setAttribute('role', 'button');
  p.setAttribute('tabindex', '0');
  p.setAttribute('aria-label', `${i + 1}番の説明を見る`);
  const go = () => show(i);
  p.addEventListener('click', go);
  p.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go()));
});
bubble.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => show(cur + Number(b.dataset.d))));
window.addEventListener('resize', () => show(cur));
show(0);
