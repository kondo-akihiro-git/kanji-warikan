import type { Env } from './types';

// 週次レポート(管理者あて)。数字は「集計から外した端末」を含まない(measure.ts / track.ts)。
const DAY = 86400;
const jst = (sec: number) => new Date((sec + 9 * 3600) * 1000).toISOString().slice(0, 10);
interface Row { n: number; d: number }

async function count(env: Env, type: string, from: number, to: number): Promise<Row> {
  const r = await env.DB.prepare('SELECT COUNT(*) AS n, COUNT(DISTINCT anon) AS d FROM logs WHERE type = ? AND at >= ? AND at < ?')
    .bind(type, from, to).first<Row>();
  return { n: r?.n ?? 0, d: r?.d ?? 0 };
}
const diff = (a: number, b: number) => (b === 0 ? (a === 0 ? '±0' : `+${a}`) : `${a >= b ? '+' : ''}${a - b}`);

export interface Report { text: string; views: number; calcs: number }

export async function weeklyReport(env: Env, now = Math.floor(Date.now() / 1000)): Promise<Report> {
  const w0 = now - 7 * DAY, w1 = now - 14 * DAY;
  const [v, vp, c, cp, reg, regp, sv, cl] = await Promise.all([
    count(env, 'view', w0, now), count(env, 'view', w1, w0), count(env, 'calc', w0, now), count(env, 'calc', w1, w0),
    count(env, 'register', w0, now), count(env, 'register', w1, w0), count(env, 'event_save', w0, now), count(env, 'click', w0, now),
  ]);
  const top = async (sql: string) => ((await env.DB.prepare(sql).bind(w0).all<{ k: string; n: number }>()).results ?? []);
  const pages = await top("SELECT path AS k, COUNT(*) AS n FROM logs WHERE type='view' AND at >= ? GROUP BY path ORDER BY n DESC LIMIT 5");
  const refs = await top("SELECT CASE WHEN substr(meta,1,instr(meta,'|')-1) = '' THEN '直接・ブックマーク・アプリ内' ELSE substr(meta,1,instr(meta,'|')-1) END AS k, COUNT(*) AS n FROM logs WHERE type='view' AND at >= ? GROUP BY k ORDER BY n DESC LIMIT 5");
  const devs = await top("SELECT CASE WHEN meta LIKE '%|m' THEN 'スマホ' ELSE 'PC' END AS k, COUNT(*) AS n FROM logs WHERE type='view' AND at >= ? GROUP BY k ORDER BY n DESC");
  const ctry = await top("SELECT COALESCE(country,'不明') AS k, COUNT(*) AS n FROM reqlog WHERE at >= ? GROUP BY k ORDER BY n DESC LIMIT 5");
  const e5 = (await env.DB.prepare('SELECT COUNT(*) AS n FROM reqlog WHERE at >= ? AND status >= 500').bind(w0).first<{ n: number }>())?.n ?? 0;
  const list = (l: Array<{ k: string; n: number }>) => (l.length ? l.map((x) => `${x.k} ${x.n}`).join(' / ') : 'なし');

  // 数字から言える気づき(簡単なルール)。くわしい分析は Claude に「週次レポートを分析して」と頼む
  const hints: string[] = [];
  const fromSearch = refs.filter((r) => /google|bing|yahoo|duckduckgo/.test(r.k)).reduce((a, r) => a + r.n, 0);
  if (v.d < 10) hints.push('外部からの閲覧はまだ少ないです。検索にのるまで数週間かかるため、今はSNSや知人への紹介で最初の利用者を作るのが近道です。');
  if (v.n > 0 && fromSearch === 0) hints.push('検索からの流入がまだありません。Search Console で「ページのインデックス登録」を確認してください。');
  if (v.d >= 10 && c.d / v.d < 0.3) hints.push('閲覧した人のうち計算まで進んだ人が3割未満です。トップの説明や入力欄の分かりやすさを見直す余地があります。');
  if (c.d >= 10 && reg.n === 0) hints.push('計算した人はいますが、登録はまだありません。記録・集計の便利さを結果の近くで伝えると増える可能性があります。');
  if (e5 > 0) hints.push(`サイト側のエラーが${e5}回ありました。管理画面「アクセス」で確認してください。`);
  if (!hints.length) hints.push('大きな問題は見つかりませんでした。');

  const text = [
    `幹事ワリカン 週次レポート(${jst(now - 7 * DAY)}〜${jst(now)})`,
    '※自分の端末(集計から外した端末)は含みません。( )内は前の週との差',
    '',
    `■ 閲覧: ${v.n}回・${v.d}台(${diff(v.d, vp.d)}台)`,
    `■ 計算: ${c.n}回・${c.d}台(${diff(c.d, cp.d)}台)`,
    `■ 新規登録: ${reg.n}人(${diff(reg.n, regp.n)})・記録: ${sv.n}件・リンククリック: ${cl.n}回`,
    `■ よく見られたページ: ${list(pages)}`,
    `■ 流入元: ${list(refs)}`,
    `■ 端末: ${list(devs)}`,
    `■ 国・地域(APIアクセス): ${list(ctry)}`,
    `■ サイト側のエラー: ${e5}回`,
    '',
    '■ 気づき',
    ...hints.map((h) => `・${h}`),
    '',
    '広告(AdSense)の収益は Google AdSense の管理画面で確認してください(規約上サイト側では計測しません)。',
    '管理画面: https://kanji-warikan.pages.dev/admin/',
  ].join('\n');
  return { text, views: v.n, calcs: c.n };
}
