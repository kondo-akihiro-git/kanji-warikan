import { $, ERR, api } from './common';

const token = location.hash.slice(1);
history.replaceState(null, '', location.pathname); // トークンをURLから消す
void api('POST', '/api/auth/verify', { token }).then((r) => {
  if (r.ok) {
    $('v-msg').textContent = '登録が完了しました。マイページへ移動します…';
    setTimeout(() => location.assign('/account/'), 800);
  } else {
    $('v-msg').textContent = ERR[String(r.body.error)] ?? 'エラーが発生しました';
    $('v-go').hidden = false;
  }
});
