import { calculate, LIMITS, type CalcInput, type ProfitMode } from '../features/calculator/calc';
import { priceWarning, profitWarning } from '../features/calculator/warnings';
import { load, save } from '../features/calculator/storage';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const yen = (n: number) => '¥' + n.toLocaleString('ja-JP');
const state = { people: 10, org: 1, discount: 0, mode: 'perOrganizer' as ProfitMode };

const expense = $<HTMLInputElement>('expense');
const profit = $<HTMLInputElement>('profit');
const err = $('err');
const go = $<HTMLButtonElement>('go');

const digits = (s: string) => s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[^0-9]/g, '').slice(0, 10);
const num = (s: string) => (s === '' ? 0 : Number(s));
const fmtInput = (el: HTMLInputElement) => {
  el.value = digits(el.value);
  if (el.value) el.value = Number(el.value).toLocaleString('ja-JP');
};
const raw = (el: HTMLInputElement) => digits(el.value);

function press(group: HTMLElement, v: string) {
  group.querySelectorAll<HTMLElement>('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
}
function syncPeople() {
  $('people').textContent = String(state.people);
  $('org').textContent = String(state.org);
}

document.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) =>
  b.addEventListener('click', () => {
    const d = Number(b.dataset.d);
    if (b.dataset.step === 'people') state.people = Math.min(LIMITS.maxPeople, Math.max(2, state.people + d));
    else state.org = Math.min(LIMITS.maxOrganizers, Math.max(1, state.org + d));
    syncPeople();
  }),
);
$('disc').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('.chip');
  if (!b) return;
  state.discount = Number(b.dataset.v);
  press($('disc'), b.dataset.v!);
});
$('mode').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('.chip');
  if (!b) return;
  state.mode = b.dataset.v as ProfitMode;
  press($('mode'), b.dataset.v!);
});
$('pchips').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('.chip');
  if (!b) return;
  profit.value = Number(b.dataset.v).toLocaleString('ja-JP');
  press($('pchips'), b.dataset.v!);
});
profit.addEventListener('input', () => {
  fmtInput(profit);
  press($('pchips'), String(num(raw(profit))));
});
expense.addEventListener('input', () => fmtInput(expense));

function read(): CalcInput {
  return {
    expense: num(raw(expense)),
    people: state.people,
    organizers: state.org,
    discount: state.discount,
    profitMode: state.mode,
    profit: num(raw(profit)),
  };
}

function show(input: CalcInput, r: { guestPrice: number; organizerPrice: number; collected: number; actualProfit: number; targetProfitTotal: number; targetProfitPerOrganizer: number; actualProfitPerOrganizer: number; basePrice: number }) {
  $('r-guest').textContent = yen(r.guestPrice);
  $('r-org').textContent = yen(r.organizerPrice);
  $('r-col').textContent = yen(r.collected);
  $('r-exp').textContent = yen(input.expense);
  $('r-pt').textContent = yen(r.targetProfitTotal);
  $('r-pp').textContent = yen(r.targetProfitPerOrganizer);
  $('r-ap').textContent = `${yen(r.actualProfit)}／${yen(r.actualProfitPerOrganizer)}`;
  const w = priceWarning(r);
  $('w-price').textContent = w.text;
  $('w-profit').textContent = profitWarning(r, input.expense) ? '利益が実費の3倍以上です。入力を確認してください' : '';
}

function renderHistory() {
  const h = $('hist');
  const s = load();
  h.textContent = '';
  if (!s) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'restore';
  b.textContent = `前回の入力を呼び出す（実費${yen(s.input.expense)}・${s.input.people}人）`;
  b.addEventListener('click', () => {
    expense.value = String(s.input.expense);
    fmtInput(expense);
    profit.value = String(s.input.profit);
    fmtInput(profit);
    Object.assign(state, { people: s.input.people, org: s.input.organizers, discount: s.input.discount, mode: s.input.profitMode });
    syncPeople();
    press($('disc'), String(state.discount));
    press($('mode'), state.mode);
    press($('pchips'), String(s.input.profit));
    err.textContent = '';
  });
  h.append(b);
}

$('f').addEventListener('submit', (e) => {
  e.preventDefault();
  if (go.disabled) return;
  const input = read();
  go.disabled = true;
  go.setAttribute('aria-busy', 'true');
  $('gotxt').textContent = '計算中…';
  setTimeout(() => {
    const r = calculate(input);
    if (r.ok) {
      err.textContent = '';
      show(input, r);
      save({ input, guestPrice: r.guestPrice, organizerPrice: r.organizerPrice, collected: r.collected, at: new Date().toISOString() });
      renderHistory();
    } else {
      err.textContent = r.errors[0] ?? '';
    }
    go.disabled = false;
    go.removeAttribute('aria-busy');
    $('gotxt').textContent = '計算する';
  }, 350);
});

syncPeople();
renderHistory();
