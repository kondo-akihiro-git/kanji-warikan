import type { Lang } from '../../../i18n';
import type { LangPack } from '../types';
import { PACK as es } from './es';
import { PACK as pt } from './pt';
import { PACK as fr } from './fr';
import { PACK as de } from './de';
import { PACK as id } from './id';
import { PACK as vi } from './vi';
import { PACK as th } from './th';
import { PACK as hi } from './hi';
import { PACK as ru } from './ru';
import { PACK as tr } from './tr';
import { PACK as it } from './it';
import { PACK as pl } from './pl';
import { PACK as ms } from './ms';
import { PACK as fil } from './fil';
import { PACK as zhTw } from './zh-tw';
import { PACK as ar } from './ar';

/** 追加言語の記事パック(言語を足すときはここに登録し、src/i18n/index.ts の ARTICLE_LANGS にも足す) */
export const PACKS: Partial<Record<Lang, LangPack>> = { es, pt, fr, de, id, vi, th, hi, ru, tr, it, pl, ms, fil, 'zh-tw': zhTw, ar };
