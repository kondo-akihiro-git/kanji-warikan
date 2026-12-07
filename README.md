# 幹事ワリカン

幹事の割引率・目標利益を考慮して、飲み会・BBQ・イベントの会費を100円単位で自動計算する静的Webサービス。登録不要・無料。計算はすべてブラウザ内。

目的: 一般公開 → 検索流入 → 利用者増 → 広告/アフィリエイトで少額収益。

## 開発（macOS/Ubuntu共通、Node 20.3+）
```bash
npm install
npm run dev        # 開発サーバ
npm run verify     # lint・型・単体・ビルド・E2E
```
スタック: Astro 5 + TypeScript（ランタイム依存なし）/ Vitest / Playwright / GitHub Actions / Cloudflare Pages。

## 引き継ぎ（AI向け）
まず [AGENTS.md](AGENTS.md)、次に `docs/` を読む。未完了の人手作業は [docs/MANUAL_ACTIONS.md](docs/MANUAL_ACTIONS.md)。
