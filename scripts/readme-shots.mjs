/* global fetch, console, document */
// README の画面画像(docs/images)を撮り直す。画面を変えたら必ず実行する。
// 使い方: 別のターミナルで `npm run preview` を起動してから `npm run shots`
// 撮影用の仮アカウントを作り、撮り終えたら削除する(開発用のローカルDBだけを使う)。
import { execFileSync } from 'node:child_process';
import { chromium } from '@playwright/test';

const BASE = 'http://localhost:4321';
const OUT = 'docs/images';
const email = `shots${Date.now()}@example.com`;
const pw = `shots-${Date.now()}`;

function verifyLink() {
  for (let i = 0; i < 20; i++) {
    const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'kanji-warikan', '--local', '--json', '--command',
      "SELECT meta FROM logs WHERE type = 'mail' ORDER BY rowid DESC LIMIT 50"], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    for (const r of JSON.parse(out)[0].results) {
      const m = JSON.parse(r.meta);
      const link = m.to === email && /\/account\/verify\/#[0-9a-f]{64}/.exec(m.text);
      if (link) return link[0];
    }
  }
  throw new Error('確認メールが見つかりません');
}

const browser = await chromium.launch();
const ip = { 'CF-Connecting-IP': `10.9.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` };
const phone = await browser.newContext({ baseURL: BASE, viewport: { width: 420, height: 900 }, deviceScaleFactor: 2, extraHTTPHeaders: ip });
const p = await phone.newPage();
const wait = () => p.waitForTimeout(800);

// 計算画面(入力して計算した状態)
await p.goto('/?notrack=1');
await p.fill('#people', '10');
await p.fill('#expense', '30000');
await p.click('#mode [data-v="total"]');
await p.fill('#profit', '3000');
await p.click('#disc [data-v="100"]');
await p.click('#go');
await wait();
await p.evaluate(() => document.querySelectorAll('.toast').forEach((e) => e.remove()));
await p.screenshot({ path: `${OUT}/calc-input.png`, fullPage: true });

// 仮アカウントで記録を作り、マイページを撮る
await p.goto('/account/');
await p.click('[data-mode="register"]');
await p.fill('#a-email', email);
await p.fill('#a-pw', pw);
await p.click('#auth-form button[type=submit]');
await p.waitForSelector('#a-sent:not(:empty)');
await p.goto(verifyLink());
await p.waitForSelector('#dash:not([hidden])');
await p.evaluate(async () => {
  const add = (name, date, expense, people, profit) => fetch('/api/events', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, date, input: { expense, people, organizers: 1, discount: 100, profitMode: 'total', profit, unit: 100 }, currency: 'JPY' }),
  }).then((r) => r.json());
  const ids = [await add('4月 歓迎会', '2026-04-18', 40000, 12, 3000), await add('8月 BBQ', '2026-08-09', 25000, 8, 3000), await add('12月 忘年会', '2026-12-05', 30000, 10, 4500)];
  for (const { id } of ids) await fetch(`/api/events/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paid: true }) });
});
await p.reload();
await p.waitForSelector('.ev-d');
await p.locator('.ev-d summary').first().click();
await wait();
await p.screenshot({ path: `${OUT}/mypage-list.png`, fullPage: true });
await p.click('[data-p=analysis]');
await wait();
await p.screenshot({ path: `${OUT}/mypage-analysis.png`, fullPage: true });
await p.evaluate(() => fetch('/api/me', { method: 'DELETE' }));

// 記事と英語版(PC幅)
const pc = await browser.newContext({ baseURL: BASE, viewport: { width: 1100, height: 900 }, extraHTTPHeaders: ip });
const q = await pc.newPage();
for (const [path, file] of [['/column/', 'column-list'], ['/column/keisha-warikan/', 'column-article'], ['/en/', 'lang-en']]) {
  await q.goto(path);
  await q.waitForTimeout(600);
  await q.screenshot({ path: `${OUT}/${file}.png` });
}
await browser.close();
console.log('docs/images を更新しました');
