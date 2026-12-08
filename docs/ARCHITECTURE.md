# 構成
Astro静的サイト（`dist/`をCDN配信）。サーバー処理・DB・アカウントなし。
- `src/features/calculator/`: calc(計算) / warnings(警告) / storage(localStorage検証付き) — UI非依存、単体テスト対象
- `src/scripts/app.ts`: DOM操作のみ。計算ボタン押下で350msのスピナー後に結果表示、二重実行防止
- `src/pages/`: トップ・guide・about・privacy・terms・contact・404・sitemap.xml
- `public/_headers`: セキュリティヘッダ+CSP（インラインJS無し: assetsInlineLimit=0）
- 保存: localStorage `kanji-warikan:last:v1` 直近1件のみ。端末間同期なし
将来の有料機能(複数保存等)は storage層を差し替え/拡張。決済は未実装。

## アカウント機能(2026-12-08追加)
- Cloudflare Pages Functions(`functions/api/*`)+ D1(`migrations/`、binding=DB、wrangler.toml)。無料プラン(超過時は課金でなく制限)。
- 認証: メール+パスワード(PBKDF2-SHA256 10万回)、セッションはランダム256bitのハッシュをD1保存、Cookie `kw_session`(HttpOnly/Secure/SameSite=Lax、30日)。
- CSRF: 変更系は Origin 同一ホスト必須+JSON限定。ログイン失敗/登録はD1でレート制限。
- 金額は保存時にサーバーで再計算(src/features/calculator/calc.ts を共有)。
- UI: /account/(日本語のみ)。分析3種=月別利益推移 / 利益率ランキング / 会費の高さチェック。保存はトップの「保存」(ログイン中のみ)。
- 制約: メール確認・パスワード再設定は未対応(メール送信基盤がないため)。1ユーザー最大500件。
