/* global console */
// 解説記事のSNS共有用画像(1200x630)を、ビルド済みの dist から作る。
// 使い方: npm run build && node scripts/make-og.mjs   (記事を変えたら作り直してコミット)
import { chromium } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

// ロゴ(ジョッキ)。文字の下端とジョッキの底をそろえる
const logo = `<img src="data:image/svg+xml;base64,${readFileSync('public/logo.svg').toString('base64')}" style="height:1.25em;vertical-align:-0.09em;margin-right:0.12em">`;

const slugs = readdirSync('dist/column', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const s of slugs) {
  const html = readFileSync(`dist/column/${s}/index.html`, 'utf8');
  const title = html.match(/<h1>(.*?)<\/h1>/)[1].split('｜')[0];
  const svg = html.match(/class="fig"[\s\S]*?(<svg[\s\S]*?<\/svg>)/)[1];
  await p.setContent(`<body style="margin:0;width:1200px;height:630px;background:#0f766e;font-family:system-ui,sans-serif;display:flex;flex-direction:column;padding:40px 56px;box-sizing:border-box">
<div style="color:#fff;font-size:52px;font-weight:800;line-height:1.3">${title}</div>
<div style="flex:1;margin:24px 0;background:#fff;border-radius:20px;padding:12px;display:flex;align-items:center"><div style="width:100%">${svg.replace('<svg ', '<svg style="width:100%;height:auto;max-height:300px" ')}</div></div>
<div style="color:#d1fae5;font-size:30px;font-weight:700">${logo}幹事ワリカン  kanji-warikan.pages.dev</div></body>`);
  await p.screenshot({ path: `public/og/${s}.png` });
  console.log(s);
}
// サイト全体の共有画像(og.png)
await p.setContent(`<body style="margin:0;width:1200px;height:630px;background:#0f766e;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px">
<div style="color:#fff;font-size:110px;font-weight:800;line-height:1">${logo}幹事ワリカン</div>
<div style="color:#d1fae5;font-size:38px;font-weight:700">幹事の利益・割引から、参加費を自動で計算</div></body>`);
await p.screenshot({ path: 'public/og.png' });
await b.close();
