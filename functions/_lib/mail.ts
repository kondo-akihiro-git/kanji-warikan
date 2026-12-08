import type { Env } from './types';
import { logEvent } from './log';

/** 送信元: MAIL_FROM、なければ管理者メールの1件目(Brevoで登録・確認したアドレスにする) */
export const mailFrom = (env: Env) => (env.MAIL_FROM || (env.ADMIN_EMAILS ?? '').split(',')[0] || '').trim();
/** BREVO_API_KEY があれば Brevo で送る(MAIL_PROVIDER は省略可)。console は開発・テスト専用 */
export const mailEnabled = (env: Env) =>
  env.MAIL_PROVIDER === 'console' || ((env.MAIL_PROVIDER ?? 'brevo') === 'brevo' && !!env.BREVO_API_KEY && /@/.test(mailFrom(env)));

const mask = (e: string) => e.replace(/^(.).*(@.*)$/, '$1***$2');

/** メール送信。未設定なら何もしない(false)。失敗してもログのみで例外は投げない */
export async function sendMail(env: Env, to: string, subject: string, text: string): Promise<boolean> {
  if (!mailEnabled(env)) return false;
  if (env.MAIL_PROVIDER === 'console') {
    // 開発・E2E専用: 本文をログに残す(本番では使わない)
    await logEvent(env, { type: 'mail', meta: JSON.stringify({ to, subject, text }) });
    return true;
  }
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY!, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ sender: { email: mailFrom(env), name: '幹事ワリカン' }, to: [{ email: to }], subject, textContent: text }),
    });
    let why = '';
    if (!r.ok) try { why = ' ' + String(((await r.json()) as { message?: unknown }).message ?? '').slice(0, 120); } catch { /* 無視 */ }
    await logEvent(env, { type: r.ok ? 'mail_sent' : 'mail_fail', meta: `${subject} → ${mask(to)} (${r.status})${why}` });
    return r.ok;
  } catch {
    await logEvent(env, { type: 'mail_fail', meta: `${subject} → ${mask(to)} (network)` });
    return false;
  }
}

export const welcomeMail = (site: string) => ({
  subject: '【幹事ワリカン】ご登録ありがとうございます',
  text: `幹事ワリカンにご登録いただきありがとうございます。\n\nマイページ: ${site}/account/\n計算ページ: ${site}/\n\nマイページでは、計算結果の保存・飲み会ごとの利益の集計・分析、デフォルト設定が使えます。\nこのメールに心当たりがない場合は、お手数ですが破棄してください。\n\n幹事ワリカン`,
});
export const resetMail = (site: string, token: string) => ({
  subject: '【幹事ワリカン】パスワード再設定のご案内',
  text: `パスワード再設定のリクエストを受け付けました。\n下記のリンクから1時間以内に新しいパスワードを設定してください。\n\n${site}/account/reset/#${token}\n\n心当たりがない場合は、このメールを破棄してください(パスワードは変更されません)。\n\n幹事ワリカン`,
});
export const testMail = (site: string) => ({
  subject: '【幹事ワリカン】テストメール',
  text: `管理画面からのテスト送信です。このメールが届いていれば、登録完了メールとパスワード再設定メールも送れます。\n\n${site}/admin/\n\n幹事ワリカン`,
});
