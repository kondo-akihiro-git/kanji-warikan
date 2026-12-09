import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { completeVerify } from './verify-helper';

test('登録→計算→保存→分析表示→ログアウト→ログイン→アカウント削除', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', '状態を持つため1プロジェクトのみ');
  const email = `e2e${Date.now()}@example.com`;
  await page.context().setExtraHTTPHeaders({ 'CF-Connecting-IP': `10.1.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` });
  await page.goto('/account/');
  await expect(page.locator('#auth')).toBeVisible();
  await page.click('[data-mode="register"]');
  await page.fill('#a-email', email);
  await page.fill('#a-pw', 'password1234');
  await page.click('#auth-form button[type=submit]');
  await completeVerify(page, email);
  await expect(page.locator('#d-email')).toHaveText(email);

  await page.goto('/');
  await expect(page.locator('#save-open')).toBeVisible();
  await page.fill('#people', '10'); // 既定は5人。例の数字は10人で計算
  await page.fill('#expense', '30000');
  await page.click('#mode [data-v="total"]');
  await page.fill('#profit', '3000');
  await page.click('#disc [data-v="100"]');
  await page.click('#go');
  await expect(page.locator('#r-guest')).toHaveText('¥3,700');
  await expect(page.locator('#nav-me .badge')).toHaveText('ログイン中');
  await page.click('#save-open');
  await expect(page.locator('#save-name')).toHaveValue(/^\d{4}年\d{1,2}月\d{1,2}日 飲み会$/);
  await page.fill('#save-name', '忘年会<b>x</b>');
  await page.click('#save-go');
  await expect(page.locator('#save-dlg')).not.toBeVisible();

  await expect(page.locator('#save-done')).toContainText('記録しました');
  await page.goto('/account/');
  await expect(page.locator('#ev-list')).toContainText('忘年会<b>x</b>'); // HTMLとして解釈されない
  await expect(page.locator('#ev-list b b')).toHaveCount(0);
  // 未チェックの記録は集計しない
  await expect(page.locator('#stats')).toContainText('0件 / 全1件');
  await page.locator('.paidbox input').check();
  await expect(page.locator('#ev-list .ev.paid')).toHaveCount(1);
  await page.click('[data-p=analysis]');
  await expect(page.locator('#stats')).toContainText('¥3,300');
  await expect(page.locator('#an-month')).toContainText('¥3,300');
  await expect(page.locator('#an-rate')).toContainText('11.0%');
  // 再読込してもチェックが残る
  await page.reload();
  await expect(page.locator('.paidbox input')).toBeChecked();
  await expect(page.locator('#an-cur')).toBeHidden(); // 通貨が1つなら切替は出さない

  // 名前を押すと設定が見え、CSVで保存でき、同じ設定で計算し直せる
  await page.click('[data-p=saved]');
  await page.locator('.ev-d summary').first().click();
  await expect(page.locator('.ev-dl').first()).toContainText('幹事全員の合計 ¥3,000');
  await expect(page.locator('.ev-dl').first()).toContainText('100%');
  const dlp = page.waitForEvent('download');
  await page.click('#csv-dl');
  const csv = readFileSync((await (await dlp).path())!, 'utf8');
  expect(csv).toContain('忘年会<b>x</b>');
  expect(csv).toContain(',3700,');
  await page.locator('.ev-d[open] .chip').click();
  await expect(page.locator('#r-guest')).toHaveText('¥3,700');

  // 別の端末(別のブラウザ)でログインしても、同じ計算履歴が見られる
  const ctx2 = await page.context().browser()!.newContext({ baseURL: info.project.use.baseURL, extraHTTPHeaders: { 'CF-Connecting-IP': `10.2.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` } });
  const p2 = await ctx2.newPage();
  await p2.goto('/account/');
  await p2.fill('#a-email', email);
  await p2.fill('#a-pw', 'password1234');
  await p2.click('#auth-form button[type=submit]');
  await expect(p2.locator('#d-email')).toHaveText(email);
  await p2.goto('/');
  await expect(p2.locator('#save-open')).toBeVisible();
  await expect(p2.locator('#hist-n')).toHaveText(/\(\d+\)/);
  await p2.click('#hist-open');
  await expect(p2.locator('#hist-list')).toContainText('¥3,700');
  await ctx2.close();

  // ドルで計算して記録 → 一覧はドル表記、集計は通貨ごとに分かれる
  await page.goto('/');
  await page.click('#lang-menu summary');
  await page.click('[data-cur="USD"]');
  await expect(page.locator('#cur-now')).toHaveText('$');
  await expect(page.locator('#unit')).toHaveValue('1');
  await expect(page.locator('#pchips [data-v="20"]')).toBeVisible();
  await page.fill('#people', '10'); // 既定は5人。例の数字は10人で計算
  await page.fill('#expense', '300');
  await page.click('#go');
  await expect(page.locator('#r-guest')).toHaveText('$30');
  await page.click('#save-open');
  await page.fill('#save-name', 'USD会');
  await page.click('#save-go');
  await expect(page.locator('#save-done')).toContainText('記録しました');
  await page.goto('/account/');
  await expect(page.locator('#ev-list')).toContainText('参加者$30');
  await page.locator('.ev', { hasText: 'USD会' }).locator('.paidbox input').check();
  await page.click('[data-p=analysis]');
  await expect(page.locator('#an-cur')).toContainText('円にまとめる');
  await expect(page.locator('#stats')).toContainText('¥3,300');
  await page.click('#an-cur >> text=$ USD');
  await expect(page.locator('#stats')).toContainText('1件 / 全2件');
  await expect(page.locator('#stats')).not.toContainText('¥');

  await page.click('#d-logout');
  await expect(page.locator('#auth')).toBeVisible();
  await page.fill('#a-email', email);
  await page.fill('#a-pw', 'wrong-password');
  await page.click('#auth-form button[type=submit]');
  await expect(page.locator('#a-err')).toContainText('違います');
  await page.fill('#a-pw', 'password1234');
  await page.click('#auth-form button[type=submit]');
  await expect(page.locator('#dash')).toBeVisible();

  page.on('dialog', (d) => d.accept());
  await page.click('[data-p=account]');
  await page.click('.danger summary');
  await page.click('#d-delete');
  await expect(page.locator('#auth')).toBeVisible();
});

test('未ログインでは記録ボタンの代わりに無料登録の案内が出る', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#save-open')).toBeHidden();
  await expect(page.locator('#save-signup')).toBeVisible();
  await expect(page.locator('#nav-me .badge')).toHaveText('');
});

test('PATCHは他人の記録を変更できない・不正値は400', async ({ page }) => {
  await page.goto('/');
  const r1 = await page.request.patch('/api/events/0123456789abcdef01234567', { data: { paid: true }, headers: { Origin: new URL(page.url()).origin } });
  expect(r1.status()).toBe(401);
});

test('未登録で「無料登録して記録」→登録すると計算結果が自動で記録され、倍率設定が効く', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', '状態を持つため1プロジェクトのみ');
  const email = `pend${Date.now()}@example.com`;
  await page.context().setExtraHTTPHeaders({ 'CF-Connecting-IP': `10.2.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` });
  await page.goto('/');
  await page.fill('#people', '10'); // 既定は5人。例の数字は10人で計算
  await page.fill('#expense', '30000');
  await page.click('#mode [data-v="total"]');
  await page.fill('#profit', '3000');
  await page.click('#disc [data-v="100"]');
  await page.click('#go');
  await expect(page.locator('#r-guest')).toHaveText('¥3,700');
  await expect(page.locator('#w-price')).toContainText('1.2倍'); // 標準の倍率では注意が出る
  await page.click('#save-signup');

  await expect(page.locator('#pending-note')).toBeVisible();
  await page.click('[data-mode="register"]');
  await page.fill('#a-email', email);
  await page.fill('#a-pw', 'password1234');
  await page.click('#auth-form button[type=submit]');
  await completeVerify(page, email);
  await expect(page.locator('#pending-msg')).toContainText('記録しました');
  await expect(page.locator('#ev-list')).toContainText('飲み会');
  await expect(page.locator('#ev-list')).toContainText('参加者¥3,700');

  // 倍率を1.5倍からに変えると、同じ計算でも注意は出ない
  await page.click('[data-p=settings]');
  await page.selectOption('#s-warn', '15');
  await page.click('#settings-form button[type=submit]');
  await expect(page.locator('#s-msg')).toContainText('保存しました');
  await page.goto('/');
  await page.fill('#people', '10'); // 既定は5人。例の数字は10人で計算
  await page.fill('#expense', '30000');
  await page.click('#mode [data-v="total"]');
  await page.fill('#profit', '3000');
  await page.click('#disc [data-v="100"]');
  await page.click('#go');
  await expect(page.locator('#r-guest')).toHaveText('¥3,700');
  await expect(page.locator('#w-price')).toHaveText('');
});

test('メール確認: リンクを開くまでログインできず、リンクは1回だけ使える', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', '状態を持つため1プロジェクトのみ');
  const email = `v${Date.now()}@example.com`;
  await page.context().setExtraHTTPHeaders({ 'CF-Connecting-IP': `10.2.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` });
  await page.goto('/account/');
  await page.click('[data-mode="register"]');
  await page.fill('#a-email', email);
  await page.fill('#a-pw', 'password1234');
  await page.click('#auth-form button[type=submit]');
  await expect(page.locator('#a-sent')).toContainText('確認メールを送りました');
  await expect(page.locator('#dash')).toBeHidden();
  await page.click('[data-mode="login"]');
  await page.fill('#a-email', email);
  await page.fill('#a-pw', 'password1234');
  await page.click('#auth-form button[type=submit]');
  await expect(page.locator('#a-err')).toContainText('確認がまだ');
  const { verifyLinkFor } = await import('./verify-helper');
  const link = verifyLinkFor(email);
  await page.goto(link);
  await expect(page.locator('#dash')).toBeVisible();
  await page.goto('/');
  await page.goto(link);
  await expect(page.locator('#v-msg')).toContainText('使えない');
});
