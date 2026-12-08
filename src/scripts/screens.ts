const dlg = document.getElementById('zoom') as HTMLDialogElement;
const frame = document.getElementById('zoom-frame') as HTMLIFrameElement;
const setW = (w: string) => {
  frame.style.width = `${w}px`;
  dlg.querySelectorAll<HTMLElement>('[data-w]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.w === w)));
};
document.querySelectorAll<HTMLButtonElement>('.thumb').forEach((b) =>
  b.addEventListener('click', () => {
    document.getElementById('zoom-t')!.textContent = b.dataset.title ?? '';
    (document.getElementById('zoom-open') as HTMLAnchorElement).href = b.dataset.src ?? '/';
    frame.src = b.dataset.src ?? '/';
    setW('390');
    dlg.showModal();
  }),
);
dlg.querySelectorAll<HTMLElement>('[data-w]').forEach((b) => b.addEventListener('click', () => setW(b.dataset.w ?? '390')));
document.getElementById('zoom-close')!.addEventListener('click', () => dlg.close());
dlg.addEventListener('close', () => { frame.src = 'about:blank'; });
