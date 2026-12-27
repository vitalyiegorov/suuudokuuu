import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';

import { buildLocalePath } from './build-locale-path.util.ts';

export const buildLocaleUrl = (locale: string, path: string): string =>
    `${SITE_ORIGIN}${buildLocalePath(locale, path)}`.replace(/\/$/u, '');
