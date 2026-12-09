import { execFileSync } from 'node:child_process';
import { expect, type Page } from '@playwright/test';

/** 開発用メール(console)はDBのlogsに本文が残る。そこから確認リンクを取り出す(テスト専用) */
export function verifyLinkFor(email: string): string {
  for (let i = 0; i < 10; i++) {
    const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'kanji-warikan', '--local', '--json', '--command',
      "SELECT meta FROM logs WHERE type = 'mail' ORDER BY rowid DESC LIMIT 100"], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const rows = (JSON.parse(out) as Array<{ results: Array<{ meta: string }> }>)[0]!.results;
    for (const r of rows) {
      const m = JSON.parse(r.meta) as { to: string; text: string };
      const link = m.to === email && /\/account\/verify\/#[0-9a-f]{64}/.exec(m.text);
      if (link) return link[0];
    }
  }
  throw new Error('確認メールが見つかりません: ' + email);
}

/** 登録ボタンを押したあと: 確認メールのリンクを開いて登録を完了し、マイページを表示 */
export async function completeVerify(page: Page, email: string) {
  await expect(page.locator('#a-sent')).toContainText('確認メールを送りました');
  await page.goto(verifyLinkFor(email));
  await expect(page.locator('#dash')).toBeVisible();
}
