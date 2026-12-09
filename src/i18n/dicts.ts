import type { Dict, Lang } from './index';
import { ja } from './ja';
import { en } from './en';
import { ko } from './ko';
import { zh } from './zh';
import { build } from './more';
import { LANGS } from './index';
import { PACKS } from '../features/column/packs';

const base: Partial<Record<Lang, Dict>> = { ja, en, ko, zh };
function make(l: Lang): Dict {
  const d = base[l] ?? build(l);
  const p = PACKS[l]?.dict;
  return p ? { ...d, ...p, nav: { ...d.nav, ...p.nav } } : d;
}
export const DICTS = Object.fromEntries(LANGS.map((l) => [l, make(l)])) as Record<Lang, Dict>;
