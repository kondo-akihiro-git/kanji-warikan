# テスト
`npm run verify`＝lint→tsc→Vitest(tests/unit)→build→Playwright(tests/e2e, mobile+desktop)。例題・境界値・不正入力・警告・localStorage破損・レイアウト不動・SEO/静的ページを検証。

単体: tests/unit(計算・通貨・認証・管理・middleware)。E2E: tests/e2e(app=計算と記事・多言語、account、admin)。
