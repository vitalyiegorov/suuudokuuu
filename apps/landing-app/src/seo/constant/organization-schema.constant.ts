import { SITE_LINKS } from '../../@generic/constant/site-links.constant.ts';
import { SITE_NAME } from '../../@generic/constant/site-name.constant.ts';
import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';

export const ORGANIZATION_SCHEMA = {
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: SITE_NAME,
    url: SITE_ORIGIN,
    logo: `${SITE_ORIGIN}/brand/icon-512.png`,
    sameAs: [SITE_LINKS.GITHUB, SITE_LINKS.APP_STORE, SITE_LINKS.GOOGLE_PLAY]
};
