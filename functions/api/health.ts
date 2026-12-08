import type { Handler } from '../_lib/types';
import { clientIp, json, noteAttempt, tooMany } from '../_lib/http';
import { mailHealth } from '../_lib/mail';

/**
 * 監視用(GitHub Actions の Healthcheck が6時間ごとに呼ぶ)。注意が必要なときだけ alert に文を入れて返す。
 * 返すのは「注意の有無」だけで、送信元や件数などの詳細は返さない。
 */
export const onRequestGet: Handler = async (c) => {
  const ip = clientIp(c.request);
  if (await tooMany(c.env, 'health', ip, 30, 3600)) return json({ ok: true, alert: null });
  await noteAttempt(c.env, 'health', ip);
  const h = await mailHealth(c.env, true);
  return json({ ok: true, alert: h.alert });
};
