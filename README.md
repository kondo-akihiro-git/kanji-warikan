# 幹事ワリカン

幹事の割引率・目標利益を考慮して、飲み会・BBQ・イベントの会費を100円単位で自動計算する静的Webサービス。登録不要・無料。計算はすべてブラウザ内。

目的: 一般公開 → 検索流入 → 利用者増 → 広告/アフィリエイトで少額収益。

## 開発（macOS/Ubuntu共通、Node 22.23.4+）
```bash
npm install
npm run dev        # 開発サーバ
npm run verify     # lint・型・単体・ビルド・E2E
```
スタック: Astro 7 + TypeScript/ Vitest / Playwright / GitHub Actions / Cloudflare Pages。

## 引き継ぎ（AI向け）
まず [docs/HANDOFF.md](docs/HANDOFF.md)(現状・日付ごとの記録・方針)、次に [AGENTS.md](AGENTS.md) と `docs/` を読む。記事は [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md)。未完了の人手作業は [docs/MANUAL_ACTIONS.md](docs/MANUAL_ACTIONS.md)。
