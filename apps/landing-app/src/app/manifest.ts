import { SITE_DESCRIPTION } from '../@generic/constant/site-description.constant.ts';
import { SITE_NAME } from '../@generic/constant/site-name.constant.ts';
import { SITE_THEME_COLOR } from '../@generic/constant/site-theme-color.constant.ts';

import type { MetadataRoute } from 'next';

const SITE_BACKGROUND_COLOR = '#000000';

export const dynamic = 'force-static';

const manifest = (): MetadataRoute.Manifest => ({
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: '/',
    display: 'browser',
    orientation: 'any',
    background_color: SITE_BACKGROUND_COLOR,
    theme_color: SITE_THEME_COLOR,
    icons: [
        { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' }
    ]
});

export default manifest;
