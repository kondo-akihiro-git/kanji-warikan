import { expect, test } from '@playwright/test';

test('例: 一般3,700円・集金33,300円', async ({ page }) => {
  await page.goto('/');
  await page.fill('#expense', '30000');
  await page.click('#disc [data-v="100"]');
  await page.click('#mode [data-v="total"]');
  await page.fill('#profit', '3000');
  await page.click('#go');
  await expect(page.locator('#r-guest')).toHaveText('¥3,700');
  await expect(page.locator('#r-col')).toHaveText('¥33,300');
});

test('人数・幹事変更とエラー表示、レイアウト不動', async ({ page }) => {
  await page.goto('/');
  const top = () => page.evaluate(() => document.getElementById('go')!.getBoundingClientRect().top + window.scrollY);
  const before = await top();
  await page.click('[data-step="org"][data-d="1"]');
  await expect(page.locator('#org')).toHaveText('2');
  await page.click('[data-step="people"][data-d="-1"]');
  await page.click('[data-step="people"][data-d="-1"]');
  await page.click('[data-step="people"][data-d="-1"]');
  await page.click('[data-step="people"][data-d="-1"]');
  await page.click('[data-step="people"][data-d="-1"]');
  await page.click('[data-step="people"][data-d="-1"]');
  await page.click('[data-step="people"][data-d="-1"]');
  await page.click('[data-step="people"][data-d="-1"]');
  await page.fill('#expense', '10000');
  await page.click('#go');
  await expect(page.locator('#err')).toContainText('0人');
  expect(await top()).toBe(before);
});

test('警告と履歴の保存・復元', async ({ page }) => {
  await page.goto('/');
  await page.fill('#expense', '30000');
  await page.click('#pchips [data-v="2000"]');
  await page.click('#go');
  await expect(page.locator('#r-guest')).not.toHaveText('—');
  await page.reload();
  await page.click('#restore');
  await expect(page.locator('#expense')).toHaveValue('30,000');
  await expect(page.locator('#profit')).toHaveValue('2,000');
});

test('破損したlocalStorageでも動く', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kanji-warikan:last:v1', '{bad'));
  await page.goto('/');
  await page.fill('#expense', '12000');
  await page.click('#go');
  await expect(page.locator('#r-guest')).not.toHaveText('—');
});

test('SEOと静的ページ', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/割り勘/);
  await expect(page.locator('link[rel=canonical]')).toHaveCount(1);
  for (const p of ['/guide/', '/privacy/', '/terms/', '/about/', '/contact/', '/sitemap.xml', '/robots.txt'])
    expect((await request.get(p)).status()).toBe(200);
  expect((await request.get('/nope/')).status()).toBe(404);
});
