// Cloudflare D1 / Pages Functions の最小限の型(外部型パッケージを増やさないため自前定義)
export interface D1Result<T = unknown> { results?: T[]; success: boolean; meta?: { changes?: number } }
export interface D1PreparedStatement {
  bind(...v: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}
export interface D1Database { prepare(q: string): D1PreparedStatement; batch(s: D1PreparedStatement[]): Promise<D1Result[]> }
export interface Env { DB: D1Database }
export interface Ctx { request: Request; env: Env; params: Record<string, string | string[]> }
export type Handler = (c: Ctx) => Promise<Response> | Response;
