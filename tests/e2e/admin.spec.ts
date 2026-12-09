import { expect, test } from '@playwright/test';
import { completeVerify } from './verify-helper';

const ADMIN = 'admin-e2e@example.com';
const PW = 'password-admin-1';

const randIp = () => `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
const origin = (base: string) => ({ Origin: new URL(base).origin, 'Content-Type': 'application/json' });

/** 管理者アカウント(初回は登録、2回目以降はログイン)でブラウザにログインする */
async function adminLogin(p: import('@playwright/test').Page) {
  await p.goto('/account/');
  await p.click('[data-mode="register"]');
  await p.fill('#a-email', ADMIN);
  await p.fill('#a-pw', PW);
  await p.click('#auth-form button[type=submit]');
  // 登録の結果(成功=マイページ / 登録済み=エラー表示)が出るまで待つ。isVisible は待たないため、
  // 以前は応答前に「失敗」と判定して、隠れたログインタブを押し続け90秒止まっていた
  await expect(p.locator('#a-sent:not(:empty)').or(p.locator('#a-err:not(:empty)')).first()).toBeVisible();
  if (await p.locator('#a-sent:not(:empty)').isVisible()) await completeVerify(p, ADMIN);
  else {
    await p.click('[data-mode="login"]');
    await p.click('#auth-form button[type=submit]');
    await expect(p.locator('#dash')).toBeVisible();
  }
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(90_000);

test('設定・パスワード変更・再設定・登録メール・管理画面の一連の流れ', async ({ page, request, baseURL, browser }, info) => {
  test.skip(info.project.name !== 'desktop', '状態を持つため1プロジェクトのみ');
  const user = `u${Date.now()}@example.com`;
  await page.context().setExtraHTTPHeaders({ 'CF-Connecting-IP': randIp() });

  // --- 一般利用者: 登録(登録メール) ---
  await page.goto('/account/');
  await page.click('[data-mode="register"]');
  await page.fill('#a-email', user);
  await page.fill('#a-pw', 'first-password-1');
  await page.click('#auth-form button[type=submit]');
  await completeVerify(page, user);
  await expect(page.locator('#admin-link')).toBeHidden();

  // デフォルト設定 → トップに反映
  await page.click('[data-p=settings]');
  await page.selectOption('#s-warn', '15');
  await page.fill('#s-expense', '24000');
  await page.fill('#s-people', '12');
  await page.fill('#s-org', '2');
  await page.fill('#s-disc', '30');
  await page.selectOption('#s-mode', 'total');
  await page.fill('#s-profit', '3000');
  await page.selectOption('#s-unit', '500');
  await page.click('#settings-form button[type=submit]');
  await expect(page.locator('#s-msg')).toContainText('保存しました');
  await page.goto('/');
  await expect(page.locator('#expense')).toHaveValue('24,000');
  await expect(page.locator('#nav-me .badge')).toHaveText('ログイン中');
  await expect(page.locator('#people')).toHaveValue('12');
  await expect(page.locator('#org')).toHaveValue('2');
  await expect(page.locator('#dpct')).toHaveValue('30');
  await expect(page.locator('#unit')).toHaveValue('500');
  await expect(page.locator('#profit')).toHaveValue('3,000');
  expect(await page.evaluate(() => document.querySelector('#cfg') !== null)).toBe(true);

  // パスワード変更(現在のパスワードが違うと失敗)
  await page.goto('/account/');
  await page.click('[data-p=account]');
  await page.fill('#pw-cur', 'bad-current-pass');
  await page.fill('#pw-new', 'second-password-2');
  await page.fill('#pw-new2', 'second-password-2');
  await page.click('#pw-form button[type=submit]');
  await expect(page.locator('#pw-msg')).toContainText('違います');
  await page.fill('#pw-cur', 'first-password-1');
  await page.click('#pw-form button[type=submit]');
  await expect(page.locator('#pw-msg')).toContainText('変更しました');
  await page.click('#d-logout');
  await page.fill('#a-email', user);
  await page.fill('#a-pw', 'first-password-1');
  await page.click('#auth-form button[type=submit]');
  await expect(page.locator('#a-err')).toContainText('違います');

  // 一般利用者は管理APIにアクセスできない
  await page.fill('#a-pw', 'second-password-2');
  await page.click('#auth-form button[type=submit]');
  await expect(page.locator('#dash')).toBeVisible();
  for (const p of ['/api/admin/overview', '/api/admin/users', '/api/admin/logs'])
    expect((await page.request.get(p)).status(), p).toBe(403);
  await page.click('#d-logout');
  expect((await request.get('/api/admin/users')).status()).toBe(401);

  // パスワード再設定(メールはconsoleプロバイダ)
  await page.goto('/account/');
  await expect(page.locator('#forgot-link')).toBeVisible();
  await page.click('#forgot-link');
  await page.fill('#f-email', user);
  await page.click('#forgot-form button[type=submit]');
  await expect(page.locator('#f-msg')).toContainText('送信しました');

  // --- 管理者: 登録→メールのリンクを取得 ---
  const actx = await browser.newContext({ baseURL, extraHTTPHeaders: { 'CF-Connecting-IP': randIp() } });
  const pa = await actx.newPage();
  await adminLogin(pa);
  const logs = await (await pa.request.get('/api/admin/logs?type=mail')).json();
  const mails = (logs.logs as Array<{ meta: string }>).map((l) => l.meta);
  expect(mails.some((m) => m.includes('ご登録ありがとうございます'))).toBe(true);
  const reset = mails.find((m) => m.includes('再設定') && m.includes(user.replace('@', '@')));
  expect(reset).toBeTruthy();
  const token = /#([0-9a-f]{64})/.exec(JSON.parse(reset!).text as string)![1];

  // 新パスワードで再設定 → ログイン
  await page.goto(`/account/reset/#${token}`);
  await page.fill('#r-pw', 'third-password-3');
  await page.fill('#r-pw2', 'third-password-3');
  await page.click('#r-form button[type=submit]');
  await expect(page.locator('#r-done')).toBeVisible();
  await page.goto('/account/'); // ハッシュのみの遷移では再読込されないため一度離れる
  await page.goto(`/account/reset/#${token}`); // 使用済みトークンは無効
  await page.fill('#r-pw', 'fourth-password-4');
  await page.fill('#r-pw2', 'fourth-password-4');
  await page.click('#r-form button[type=submit]');
  await expect(page.locator('#r-msg')).toContainText('期限が切れています');
  await page.goto('/account/');
  await page.fill('#a-email', user);
  await page.fill('#a-pw', 'third-password-3');
  await page.click('#auth-form button[type=submit]');
  await expect(page.locator('#dash')).toBeVisible();
  await page.click('#d-logout');

  // --- 管理画面 ---
  await page.goto('/admin/');
  await expect(page.locator('#ad-login')).toBeVisible();
  await page.fill('#ad-email', ADMIN);
  await page.fill('#ad-pw', PW);
  await page.click('#ad-form button[type=submit]');
  await expect(page.locator('#ad-main')).toBeVisible();
  await expect(page.locator('#ov-stats')).toContainText('登録者数');
  // メールの状態とテスト送信(開発用の console 送信)
  await expect(page.locator('#mail-test')).toBeVisible();
  await page.click('#mail-test');
  await expect(page.locator('#mail-msg')).toContainText('送信しました');
  await page.click('[data-tab="access"]');
  await expect(page.locator('#ac-stats')).toContainText('通信(24時間)');
  await expect(page.locator('#ac-recent')).toContainText('/api/');
  await page.click('[data-tab="users"]');
  await expect(page.locator('#users-table')).toContainText(user);
  await page.locator('#users-table tr', { hasText: user }).getByText('詳細').click();
  await expect(page.locator('#user-detail')).toBeVisible();
  await page.click('[data-tab="logs"]');
  await page.selectOption('#log-type', 'pw_change');
  await expect(page.locator('#logs-table')).toContainText('パスワード変更');
  // 画面一覧(タブ内に表示。別ページへ移動しない)
  await page.click('[data-tab="screens"]');
  await expect(page).toHaveURL(/\/admin\/$/);
  await expect(page.locator('.flowsvg:visible')).toHaveCount(1);
  expect(await page.locator('.shot').count()).toBeGreaterThanOrEqual(15);
  await page.locator('.thumb').first().click();
  await expect(page.locator('#zoom')).toBeVisible();
  await page.click('#zoom [data-w="1000"]');
  expect(await page.locator('#zoom-frame').evaluate((e) => e.getBoundingClientRect().width)).toBeGreaterThan(900);
  await page.click('#zoom-close');
});

test('計測: 計算実行とクリックが記録される(個人情報なし)', async ({ page, request, baseURL, browser }, info) => {
  test.skip(info.project.name !== 'desktop', '状態を持つため1プロジェクトのみ');
  const H = origin(baseURL!);
  await page.goto('/');
  await page.evaluate(() => {
    const a = document.createElement('a');
    a.href = '#x';
    a.dataset.ad = 'e2e-affiliate';
    a.textContent = 'pr';
    document.body.append(a);
  });
  await page.fill('#expense', '12345');
  await page.click('#go');
  await expect(page.locator('#r-guest')).not.toHaveText('—');
  await page.click('[data-ad="e2e-affiliate"]');
  await page.waitForTimeout(500);
  const pa = await (await browser.newContext({ baseURL, extraHTTPHeaders: { 'CF-Connecting-IP': randIp() } })).newPage();
  await adminLogin(pa);
  const logs = await (await pa.request.get('/api/admin/logs')).json();
  const txt = JSON.stringify(logs.logs);
  expect(txt).toContain('"type":"calc"');
  expect(txt).toContain('e2e-affiliate');
  expect(txt).not.toContain('12345');
  // 不正な計測リクエストは拒否
  expect((await request.post('/api/track', { headers: H, data: { type: 'evil' } })).status()).toBe(400);
  expect((await request.post('/api/track', { headers: { 'Content-Type': 'application/json' }, data: { type: 'calc' } })).status()).toBe(403);
  // ページ閲覧(流入元はドメインだけ)が記録され、まとめに出る
  expect(txt).toContain('"type":"view"');
  await pa.goto('/admin/');
  await expect(pa.locator('#rp-key')).toContainText('見に来た人');
  await expect(pa.locator('#rp-hints')).toContainText('まず確認すること');
  await expect(pa.locator('#rp-lists')).toContainText('よく見られたページ');
  // 一覧APIはページ送りできる
  const p1 = await (await pa.request.get('/api/admin/logs?page=1&size=1')).json();
  expect(p1.logs.length).toBe(1);
  expect(p1.hasMore).toBe(true);
  const p2 = await (await pa.request.get('/api/admin/logs?page=2&size=1')).json();
  expect(p2.page).toBe(2);
  expect(p2.logs[0].id).not.toBe(p1.logs[0].id);
});

test('計測: ?notrack=1 を開いた端末は数えない(?notrack=0 で戻る)', async ({ page, browser, baseURL }, info) => {
  test.skip(info.project.name !== 'desktop', '状態を持つため1プロジェクトのみ');
  await page.goto('/?notrack=1');
  await expect(page.locator('.toast')).toContainText('集計に含めない');
  await expect(page).toHaveURL(/\/$/);
  const sent: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/api/track')) sent.push(r.postData() ?? ''); });
  await page.reload();
  await page.fill('#expense', '30000');
  await page.click('#go');
  await page.waitForTimeout(600);
  expect(sent).toHaveLength(0);
  expect((await page.context().cookies()).some((c) => c.name === 'kw_nt' && c.value === '1')).toBe(true);
  await page.goto('/?notrack=0');
  await expect(page.locator('.toast')).toContainText('戻しました');
  await page.reload();
  await page.waitForTimeout(600);
  expect(sent.some((s) => s.includes('"type":"view"'))).toBe(true);
  void browser; void baseURL;
});
