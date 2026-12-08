import type { Env } from './types';
import { logEvent } from './log';

export const mailEnabled = (env: Env) =>
  (env.MAIL_PROVIDER === 'brevo' && !!env.BREVO_API_KEY && !!env.MAIL_FROM) || env.MAIL_PROVIDER === 'console';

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
      body: JSON.stringify({ sender: { email: env.MAIL_FROM, name: '幹事ワリカン' }, to: [{ email: to }], subject, textContent: text }),
    });
    await logEvent(env, { type: r.ok ? 'mail_sent' : 'mail_fail', meta: `${subject} → ${mask(to)} (${r.status})` });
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
