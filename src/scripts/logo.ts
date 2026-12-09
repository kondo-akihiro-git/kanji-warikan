// ロゴのジョッキの底を、「幹事ワリカン」の文字の下端にぴったりそろえる。
// 文字の下端は端末のフォントで変わるので、表示した端末で実際に測って合わせる。
const sp = document.querySelector<HTMLElement>('.brand span');
const logo = document.querySelector<HTMLElement>('.brand .logo');
if (sp && logo) {
  const fit = () => {
    const cs = getComputedStyle(sp);
    const c = document.createElement('canvas').getContext('2d');
    if (!c) return;
    c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const size = parseFloat(cs.fontSize) || 16;
    const d = c.measureText(sp.textContent ?? '').actualBoundingBoxDescent;
    if (Number.isFinite(d)) logo.style.setProperty('--logo-drop', `${(d / size).toFixed(3)}em`);
  };
  fit();
  void document.fonts?.ready.then(fit);
}
