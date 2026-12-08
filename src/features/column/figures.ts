/** 記事の図(すべてこのサイト用に作ったオリジナルのSVG。写真や他サイトの画像は使わない)。 */
const P = '#0f766e';
const L = '#e6f2f0';
const T = '#1f2937';
const G = '#6b7280';
const W = (h: number, body: string) =>
  `<svg viewBox="0 0 600 ${h}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif" font-size="18" fill="${T}">${body}</svg>`;
const box = (x: number, y: number, w: number, h: number, fill = L, stroke = P) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const tx = (x: number, y: number, s: string, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`;
const mid = 'text-anchor="middle"';

export interface Figure { svg: string; alt: string; caption: string }

/** 傾斜割り勘: 3万円・10人・幹事2人が半額 */
const keisha: Figure = {
  alt: '10人の棒グラフ。幹事2人は1,700円、ほかの8人は3,400円。',
  caption: '30,000円・10人・幹事2人が半額のとき(100円単位に切り上げ)。',
  svg: W(275, [
    tx(300, 30, '1人あたりの金額(30,000円・10人)', `${mid} font-weight="700"`),
    ...Array.from({ length: 10 }, (_, i) => {
      const k = i < 2;
      const h = k ? 70 : 140;
      const x = 30 + i * 56;
      return `<rect x="${x}" y="${210 - h}" width="44" height="${h}" rx="6" fill="${k ? '#b45309' : P}"/>` + tx(x + 22, 210 - h + 22, k ? '1,700' : '3,400', `${mid} font-size="14" fill="#fff" font-weight="700"`) + tx(x + 22, 232, k ? '幹事' : '', `${mid} font-size="15"`);
    }),
    tx(300, 262, '幹事2人=半額 / ほかの8人=同額', `${mid} fill="${G}" font-size="17"`),
  ].join('')),
};

/** 忘年会: 年表 */
const bonenkai: Figure = {
  alt: '年表。1430年に「看聞日記」に「としわすれ」の記述。近世から明治に「忘年会」の呼び名が定着。',
  caption: '「年忘れ」から「忘年会」へ。起源には鎌倉時代説もあり、はっきりしていません。',
  svg: W(150, [
    `<line x1="40" y1="70" x2="560" y2="70" stroke="${P}" stroke-width="4"/>`,
    ...[[90, '1430年', '看聞日記に', '「としわすれ」'], [300, '近世〜明治', '「忘年会」の', '呼び名が定着'], [510, '今', '社内・仲間内の', '年末の行事']].map(([x, a, b, c]) =>
      `<circle cx="${x}" cy="70" r="9" fill="${P}"/>` + tx(Number(x), 45, String(a), `${mid} font-weight="700"`) + tx(Number(x), 100, String(b), `${mid} font-size="17"`) + tx(Number(x), 120, String(c), `${mid} font-size="17"`)),
  ].join('')),
};

/** 集金: 端数の4方式 */
const shukin: Figure = {
  alt: '10,000円を3人で分ける例。切り捨ては3,333円で1円不足、切り上げは3,334円で2円余る。',
  caption: '10,000円を3人で割ると、3,333.33…円。端数の扱いは先に決めておきます。',
  svg: W(190, [
    tx(300, 26, '10,000円 ÷ 3人 の端数', `${mid} font-weight="700"`),
    box(30, 44, 250, 120), box(320, 44, 250, 120),
    tx(155, 72, '切り捨て', `${mid} font-weight="700"`), tx(155, 102, '3,333円 × 3人', mid), tx(155, 128, '= 9,999円(1円 足りない)', `${mid} fill="#b45309"`), tx(155, 150, '→ 幹事が1円かぶる', `${mid} font-size="17" fill="${G}"`),
    tx(445, 72, '切り上げ', `${mid} font-weight="700"`), tx(445, 102, '3,334円 × 3人', mid), tx(445, 128, '= 10,002円(2円 余る)', `${mid} fill="${P}"`), tx(445, 150, '→ 幹事が受け取る/次回へ', `${mid} font-size="17" fill="${G}"`),
  ].join('')),
};

/** 上司の負担: 調査 */
const joshi: Figure = {
  alt: '会社の飲み会代の払い方の調査。割り勘37%、会社の経費27%、年上が払う21%。',
  caption: '会社の飲み会代の払い方(ベースメントアップスの調査。実施時期は記事に明記なし)。',
  svg: W(200, [
    tx(300, 26, '会社の飲み会代、どう払う?', `${mid} font-weight="700"`),
    ...[['割り勘', 37], ['会社の経費', 27], ['年上が払う', 21]].map(([n, v], i) =>
      tx(20, 72 + i * 48, String(n), 'font-size="18"') + `<rect x="130" y="${52 + i * 48}" width="${Number(v) * 11}" height="30" rx="6" fill="${i === 0 ? P : '#7cb8b0'}"/>` + tx(130 + Number(v) * 11 + 8, 74 + i * 48, `${v}%`, 'font-weight="700"')),
  ].join('')),
};

/** 税金: 判断の流れ */
const zeikin: Figure = {
  alt: '参加者による分かれ道。社内だけなら福利厚生費になることがある。取引先が入ると交際費で、1人10,000円以下なら除外できる場合がある。',
  caption: '考え方の流れ(一般的な説明です。最終判断は税理士や国税庁の資料で確認してください)。',
  svg: W(230, [
    box(200, 14, 200, 44, '#fff'), tx(300, 42, '参加するのは誰?', `${mid} font-weight="700"`),
    `<path d="M260 58 L130 96 M340 58 L470 96" stroke="${P}" stroke-width="2" fill="none"/>`,
    box(20, 96, 220, 110), tx(130, 124, '社内の人だけ', `${mid} font-weight="700"`), tx(130, 150, '全員が参加できて', `${mid} font-size="17"`), tx(130, 170, '常識的な金額なら', `${mid} font-size="17"`), tx(130, 190, '福利厚生費になることも', `${mid} font-size="17"`),
    box(360, 96, 220, 110), tx(470, 124, '取引先も参加', `${mid} font-weight="700"`), tx(470, 150, '交際費にあたる', `${mid} font-size="17"`), tx(470, 170, '1人10,000円以下なら', `${mid} font-size="17"`), tx(470, 190, '除外できる場合あり', `${mid} font-size="17"`),
  ].join('')),
};

/** お通し・席料 */
const otoshi: Figure = {
  alt: 'お通しは食べると合意したとみなされやすく、断れば払わなくてよいとされる。サービス料や席料は事前の表示が必要。',
  caption: '弁護士などの解説をまとめた考え方です。迷ったら会計の前に店員さんに聞きます。',
  svg: W(200, [
    box(20, 20, 270, 160), box(310, 20, 270, 160),
    tx(155, 50, 'お通し', `${mid} font-weight="700"`), tx(155, 84, '席に出てきたら…', `${mid} font-size="17" fill="${G}"`), tx(155, 112, '食べる → 合意とみなされやすい', `${mid} font-size="17"`), tx(155, 138, '断る → 払わなくてよいとされる', `${mid} font-size="17"`), tx(155, 164, '(店が説明していることが前提)', `${mid} font-size="15" fill="${G}"`),
    tx(445, 50, '席料・サービス料', `${mid} font-weight="700"`), tx(445, 84, '会計でいきなり…', `${mid} font-size="17" fill="${G}"`), tx(445, 112, '事前に分かる表示があるか?', `${mid} font-size="17"`), tx(445, 138, 'ない → 合意がない可能性', `${mid} font-size="17"`), tx(445, 164, 'ある → 断るのは難しい', `${mid} font-size="17"`),
  ].join('')),
};

/** 世界 */
const world: Figure = {
  alt: '4つの国の会計の考え方。韓国は目上が払うのが基本。中国はホストが払う。ドイツはチップが任意で端数を切り上げる。アメリカはチップが別に加わる。',
  caption: '国や世代、場面でちがいます。あくまで傾向です。',
  svg: W(250, [
    ...[['韓国', '目上や主催者が払う', '若い世代は割り勘が増加', 20, 20], ['中国', 'ホストが払うのが基本', '割り勘は親しい間柄で', 310, 20], ['ドイツ', 'チップは任意', '端数を切り上げることが多い', 20, 135], ['アメリカ', 'チップが食事代に別加算', '含まれているか確認', 310, 135]].map(([n, a, b, x, y]) =>
      box(Number(x), Number(y), 270, 100) + tx(Number(x) + 135, Number(y) + 30, String(n), `${mid} font-weight="700"`) + tx(Number(x) + 135, Number(y) + 58, String(a), `${mid} font-size="17"`) + tx(Number(x) + 135, Number(y) + 80, String(b), `${mid} font-size="17"`)),
  ].join('')),
};

/** Going Dutch */
const dutch: Figure = {
  alt: '2つの説の比較。英蘭戦争の悪口という説は証拠が見つかっていない。19世紀アメリカの俗語という見方が有力。',
  caption: '「Dutch treat」の初出は1873年、「go Dutch」は1914年の記録があるとされます。',
  svg: W(190, [
    box(20, 20, 270, 150, '#fff', '#b45309'), box(310, 20, 270, 150),
    tx(155, 50, 'よく聞く説', `${mid} font-weight="700"`), tx(155, 84, '英国とオランダの', `${mid} font-size="17"`), tx(155, 104, '戦争中の悪口が由来', `${mid} font-size="17"`), tx(155, 140, '→ 裏付けは見つからず', `${mid} font-size="17" fill="#b45309"`),
    tx(445, 50, '有力とされる見方', `${mid} font-weight="700"`), tx(445, 84, '19世紀アメリカの俗語', `${mid} font-size="17"`), tx(445, 104, '1873年の新聞に初出', `${mid} font-size="17"`), tx(445, 140, '→ Dutchの意味は諸説', `${mid} font-size="17" fill="${P}"`),
  ].join('')),
};

/** 割り勘の歴史 */
const history: Figure = {
  alt: '年表。室町時代末期に各出、1737年に割前、1867年に割前勘定、1925年に割勘の記録。',
  caption: '年は日本国語大辞典で確認できる最も古い例とされ、使われ始めた年そのものとは限りません。',
  svg: W(160, [
    `<line x1="40" y1="70" x2="560" y2="70" stroke="${P}" stroke-width="4"/>`,
    ...[[60, '室町末期', '各出'], [210, '1737年', '割前'], [380, '1867年', '割前勘定'], [540, '1925年', '割勘']].map(([x, a, b]) =>
      `<circle cx="${x}" cy="70" r="9" fill="${P}"/>` + tx(Number(x), 44, String(a), `${mid} font-weight="700"`) + tx(Number(x), 108, String(b), `${mid} font-size="18"`)),
    tx(300, 146, '「割勘」は「割前勘定」を縮めた言葉', `${mid} font-size="17" fill="${G}"`),
  ].join('')),
};

/** 飲まない人 */
const nomanai: Figure = {
  alt: '3つのやり方。全員同額、飲まない人だけ少し安く、飲み物だけ別会計。',
  caption: 'どれが正解ということはありません。先に決めて、案内に書いておきます。',
  svg: W(190, [
    ...[['全員同額', '簡単', 'でも不満が出やすい', 20], ['飲まない人を安く', '500〜1,000円引き', '差額は先に伝える', 210], ['飲み物は別会計', '飲んだ分だけ払う', '手間は増える', 400]].map(([a, b, c, x]) =>
      box(Number(x), 20, 180, 150) + tx(Number(x) + 90, 54, String(a), `${mid} font-weight="700" font-size="18"`) + tx(Number(x) + 90, 96, String(b), `${mid} font-size="18"`) + tx(Number(x) + 90, 124, String(c), `${mid} font-size="18" fill="${G}"`)),
  ].join('')),
};

export const FIGURES = { keisha, bonenkai, shukin, joshi, zeikin, otoshi, world, dutch, history, nomanai };
