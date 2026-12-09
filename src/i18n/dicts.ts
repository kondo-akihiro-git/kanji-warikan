import type { Dict, Lang } from './index';
import { ja } from './ja';
import { en } from './en';
import { ko } from './ko';
import { zh } from './zh';
import { build } from './more';
import { LANGS } from './index';

const base: Partial<Record<Lang, Dict>> = { ja, en, ko, zh };
export const DICTS = Object.fromEntries(LANGS.map((l) => [l, base[l] ?? build(l)])) as Record<Lang, Dict>;
