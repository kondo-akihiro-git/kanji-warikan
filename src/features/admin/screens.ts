/**
 * 画面管理の定義(画面一覧・遷移図の元データ)。
 * 画面を追加・変更・遷移を変えたら、ここも必ず更新する(docs/UI_SPEC.md 参照)。
 */
export interface Screen { id: string; title: string; path: string; note: string; x: number; y: number }
export interface Edge { a: string; b: string; both?: boolean; label?: string }

export const SCREENS: Screen[] = [
  { id: 'home', title: 'トップ(計算)', path: '/', note: '費用・人数・利益・割引を入力して計算。結果・履歴・(ログイン時)保存。', x: 30, y: 235 },
  { id: 'guide', title: '使い方', path: '/guide/', note: '実画面に番号付きの吹き出しで操作手順を説明。', x: 280, y: 30 },
  { id: 'calc', title: '計算方法', path: '/guide/calculation/', note: '計算手順の図解と計算例。', x: 280, y: 95 },
  { id: 'tips', title: '飲み会代の決め方', path: '/guide/tips/', note: '飲み会代の決め方の解説(日本語のみ)。', x: 280, y: 160 },
  { id: 'column', title: '解説記事', path: '/column/', note: '解説記事20本(図・計算例が1記事2〜3点・出典つき・日本語/英/韓/中。FAQ構造化データ付き)。', x: 280, y: 200 },
  { id: 'faq', title: 'よくある質問', path: '/faq/', note: 'ツールと各記事のよくある質問(4言語。FAQ構造化データ付き)。', x: 790, y: 200 },
  { id: 'account', title: 'マイページ', path: '/account/', note: 'ログイン/登録、保存一覧、分析3種、デフォルト設定、パスワード変更、削除。', x: 280, y: 240 },
  { id: 'en', title: 'トップ(English)', path: '/en/', note: '多言語版。ko/zhも同構造。', x: 280, y: 330 },
  { id: 'ko', title: 'トップ(한국어)', path: '/ko/', note: '多言語版。', x: 280, y: 385 },
  { id: 'zh', title: 'トップ(简体中文)', path: '/zh/', note: '多言語版。', x: 280, y: 440 },
  { id: 'privacy', title: 'プライバシーポリシー', path: '/privacy/', note: '個人情報・Cookie・計測・アカウントの扱い。', x: 540, y: 30 },
  { id: 'terms', title: '利用規約', path: '/terms/', note: '免責・アカウント条項。', x: 540, y: 85 },
  { id: 'about', title: '運営者情報', path: '/about/', note: '運営形態・連絡先。', x: 540, y: 140 },
  { id: 'contact', title: 'お問い合わせ', path: '/contact/', note: 'GitHub Issuesへの案内。', x: 540, y: 195 },
  { id: 'reset', title: 'パスワード再設定', path: '/account/reset/', note: 'メールのリンクから新パスワードを設定(noindex)。', x: 540, y: 265 },
  { id: 'admin', title: '管理画面', path: '/admin/', note: '利用状況・利用者・ログ・クリック計測(管理者のみ・noindex)。', x: 540, y: 345 },
  { id: 'admin-screens', title: '画面管理', path: '/admin/screens/', note: '本ページ。各画面のUIと遷移図(管理者のみ)。', x: 790, y: 345 },
  { id: 'notfound', title: '404', path: '/404/', note: '存在しないURL。', x: 790, y: 440 },
];

export const EDGES: Edge[] = [
  { a: 'home', b: 'guide', both: true, label: '使い方' },
  { a: 'home', b: 'calc', both: true },
  { a: 'home', b: 'tips' },
  { a: 'home', b: 'account', both: true, label: 'マイページ/保存' },
  { a: 'home', b: 'en', both: true, label: '言語' },
  { a: 'home', b: 'ko', both: true },
  { a: 'home', b: 'zh', both: true },
  { a: 'guide', b: 'privacy', label: 'フッター' },
  { a: 'guide', b: 'terms' },
  { a: 'tips', b: 'about' },
  { a: 'home', b: 'column', label: 'フッター' },
  { a: 'column', b: 'home' },
  { a: 'column', b: 'faq' },
  { a: 'tips', b: 'contact' },
  { a: 'account', b: 'reset', label: 'メール' },
  { a: 'account', b: 'admin', label: '管理者のみ' },
  { a: 'admin', b: 'admin-screens', both: true },
];
export const NODE_W = 190;
export const NODE_H = 40;
