# ホスティング比較と決定
採用: **Cloudflare Pages**（Freeプラン）。
根拠（公式 https://developers.cloudflare.com/pages/platform/limits/ ）: 静的リクエスト・帯域は無制限、ビルド月500回、1サイト20,000ファイル、独自ドメイン可、GitHub連携。静的のみで従量課金(Functions)を使わないため課金は発生しない構成。商用/広告掲載の可否はCloudflare利用規約を要確認（未確認: docs/MANUAL_ACTIONS.md）。
他候補: GitHub Pages（規約上、主に商取引/SaaS目的の利用は不可とされるため不採用）、Netlify/Vercel（無料枠の転送量制限・商用制限(Vercel Hobbyは非商用)があり不採用）。※Netlify/Vercelの詳細は公式未再確認。
無料サブドメイン `kanji-warikan.pages.dev`（取得可否はプロジェクト作成時に確定）。
