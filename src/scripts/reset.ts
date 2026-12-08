import { $, ERR, api } from './common';

const token = location.hash.slice(1);
history.replaceState(null, '', location.pathname); // トークンをURLから消す
$('r-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pw = $<HTMLInputElement>('r-pw').value;
  if (pw !== $<HTMLInputElement>('r-pw2').value) {
    $('r-msg').textContent = 'パスワードが一致しません';
    return;
  }
  const r = await api('POST', '/api/auth/reset', { token, password: pw });
  if (r.ok) {
    $('r-form').hidden = true;
    $('r-msg').textContent = '';
    $('r-done').hidden = false;
  } else {
    $('r-msg').textContent = ERR[String(r.body.error)] ?? 'エラーが発生しました';
  }
});
