import type { Handler } from '../_lib/types';
import { json } from '../_lib/http';
import { mailEnabled } from '../_lib/mail';
import { googleEnabled } from '../_lib/google';

export const onRequestGet: Handler = (c) => json({ mail: mailEnabled(c.env), google: googleEnabled(c.env) });
