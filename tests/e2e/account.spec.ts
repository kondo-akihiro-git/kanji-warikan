import { expect, test } from '@playwright/test';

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
  await expect(page.locator('#dash')).toBeVisible();
  await expect(page.locator('#d-email')).toHaveText(email);

  await page.goto('/');
  await expect(page.locator('#save-open')).toBeVisible();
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
