# 構成
Astro静的サイト（`dist/`をCDN配信）。サーバー処理・DB・アカウントなし。
- `src/features/calculator/`: calc(計算) / warnings(警告) / storage(localStorage検証付き) — UI非依存、単体テスト対象
- `src/scripts/app.ts`: DOM操作のみ。計算ボタン押下で350msのスピナー後に結果表示、二重実行防止
- `src/pages/`: トップ・guide・about・privacy・terms・contact・404・sitemap.xml
- `public/_headers`: セキュリティヘッダ+CSP（インラインJS無し: assetsInlineLimit=0）
- 保存: localStorage `kanji-warikan:last:v1` 直近1件のみ。端末間同期なし
将来の有料機能(複数保存等)は storage層を差し替え/拡張。決済は未実装。
