/**
 * 一覧APIのページ送り。?page=1,2,… と ?size=(既定15・最大100)。
 * 1件多く取って「次のページがあるか」を判定する。一覧を返すAPIは必ずこれを使う。
 */
export interface Page { page: number; size: number; offset: number }
export function pageOf(url: string, def = 15, max = 100, key = 'page'): Page {
  const q = new URL(url).searchParams;
  const n = (v: string | null, d: number) => (v && /^\d{1,6}$/.test(v) ? Number(v) : d);
  const page = Math.max(1, n(q.get(key), 1));
  const size = Math.min(max, Math.max(1, n(q.get('size'), def)));
  return { page, size, offset: (page - 1) * size };
}
/** size+1件取った結果を、そのページの分と「次があるか」に分ける。total(全件数)があれば総ページ数も返す */
export function paged<T>(rows: T[], p: Page, total?: number): { items: T[]; page: number; hasMore: boolean; pages: number } {
  const pages = total === undefined ? p.page + (rows.length > p.size ? 1 : 0) : Math.max(1, Math.ceil(total / p.size));
  return { items: rows.slice(0, p.size), page: p.page, hasMore: rows.length > p.size, pages };
}
