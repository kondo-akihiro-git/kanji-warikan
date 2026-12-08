import type { Handler } from '../_lib/types';
import { json } from '../_lib/http';
import { mailEnabled } from '../_lib/mail';

export const onRequestGet: Handler = (c) => json({ mail: mailEnabled(c.env) });
