import { SITE_THEME_COLOR } from './site-theme-color.constant.ts';

import type { Viewport } from 'next';

export const SITE_VIEWPORT: Viewport = {
    themeColor: SITE_THEME_COLOR,
    colorScheme: 'dark',
    viewportFit: 'cover'
};
