# 技術判断
- 2026-12-08 Astro 5固定: Astro 7はNode>=22要。開発機Node 20で動くため5系。CIはNode 22。
- 型検査はtsc: Node20で`astro check`が動作しない。
- 依存最小: ランタイム依存0。React不使用（UIはバニラTS）。
- サービス名「幹事ワリカン」: 検索語(幹事/割り勘)を含み用途が明瞭。競合名との誤認を避ける一般名。商標調査は簡易(未実施の公式検索あり→MANUAL_ACTIONS)。
- 解析はCookie不使用のCloudflare Web Analytics（トークン設定で有効）。GA4は同意管理が必要なため見送り。
- npm auditの指摘(astro/esbuild/sharp/zod)は開発時/ビルド時のみ。本番成果物は静的で影響なし（要定期確認）。
