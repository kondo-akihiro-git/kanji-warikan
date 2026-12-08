# Claude Code向け
共通ルールは @AGENTS.md。補足:
- 回答は簡潔に。ブランチ運用: 作業はfeatureブランチ→PR→CI成功でmain。
- Node 22.23.4以上が必要(Astro 7)。`.nvmrc` 参照。型検査は `npm run check`（tsc）。
- Macでrolldownのoptional依存が欠ける場合: `npm i -D @rolldown/binding-darwin-arm64@<rolldownと同版>`（package.jsonはoptionalDependencies）。
