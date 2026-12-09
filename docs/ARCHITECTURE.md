# 構成(2026-12-09 更新)
Astro 7 の静的サイト(`dist/` を Cloudflare Pages で配信)+ Pages Functions(`functions/api/*`)+ D1(SQLite)。すべて無料プラン。

## 画面(src/pages)
- 画面は20言語(追加16言語は計算画面のみ・`src/i18n/more.ts`)。記事系は4言語(ja は `/`、en/ko/zh は `/[lang]/`): トップ(計算) / guide(使い方) / guide/calculation(計算方法) / column(記事一覧) / column/[slug](記事20本) / faq
- 日本語のみ: guide/tips / about / privacy / terms / contact / account(マイページ) / account/reset(再設定) / admin(管理画面・noindex) / admin/screens(画面一覧) / 404
- sitemap.xml は `src/pages/sitemap.xml.ts` が生成(多言語は hreflang つき)

## コード
- `src/features/calculator/`: 計算(calc)・警告・通貨。UI非依存でサーバーとも共有し、単体テストの対象
- `src/features/column/`: 記事・図(詳細は docs/CONTENT_GUIDE.md)
- `src/features/admin/screens.ts`: 管理画面の画面一覧の元データ(画面を足したら更新)
- `src/scripts/*.ts`: ブラウザ側の処理。DOM は textContent / DOM API で組み立てる
- `public/_headers`: セキュリティヘッダと CSP(インラインJSなし)

## API(functions/api)
| パス | 内容 | 認可 |
|---|---|---|
| POST auth/register・login・logout・forgot・reset | 登録・ログイン・ログアウト・再設定メール・再設定 | 同一オリジン+回数制限 |
| GET/DELETE me、POST me/password | 自分の情報・退会・パスワード変更 | ログイン |
| GET/POST events、PATCH/DELETE events/:id | 保存した会の一覧・保存・集金済み切替・削除 | ログイン・本人のみ |
| PUT/DELETE settings | 計算の初期値 | ログイン |
| GET rates | 為替(Frankfurter、6時間キャッシュ) | ログイン |
| POST track | 匿名の利用計測 | 同一オリジン+回数制限 |
| GET config・health | メール有効か・監視 | なし(詳細は返さない) |
| admin/* | 利用者・ログ・アクセス・週次レポート・テストメール | ADMIN_EMAILS の管理者のみ |
`_middleware.ts` が全APIの応答を reqlog に記録(IP・本文は記録しない)し、例外は中身を出さず500にする。

## DB(migrations/)
users / sessions / password_resets / events / user_settings / attempts(回数制限) / logs(90日で削除) / reqlog(30日で削除)。

## 認証
メール+パスワード(PBKDF2-SHA256 10万回)。セッションは256bit乱数のハッシュをD1に保存し、Cookie `kw_session`(HttpOnly/Secure/SameSite=Lax、30日)。変更系は Origin 同一ホスト必須+JSONのみ。金額は保存時にサーバーで再計算する。1人500件まで。
