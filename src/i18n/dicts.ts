import type { Dict, Lang } from './index';
import { ja } from './ja';
import { en } from './en';
import { ko } from './ko';
import { zh } from './zh';

export const DICTS: Record<Lang, Dict> = { ja, en, ko, zh };
