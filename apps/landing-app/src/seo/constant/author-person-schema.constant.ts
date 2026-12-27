import { SITE_AUTHOR_NAME } from '../../@generic/constant/site-author-name.constant.ts';
import { SITE_LINKS } from '../../@generic/constant/site-links.constant.ts';
import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';

export const AUTHOR_PERSON_SCHEMA = {
    '@type': 'Person',
    '@id': `${SITE_ORIGIN}/about#person`,
    name: SITE_AUTHOR_NAME,
    url: `${SITE_ORIGIN}/about`,
    sameAs: [SITE_LINKS.AUTHOR_PROFILE]
};
