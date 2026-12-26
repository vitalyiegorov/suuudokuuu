import { isNotEmptyString } from '@rnw-community/shared';

import { DAILY_OG_IMAGE_SLUG } from '../constant/daily-og-image-slug.constant.ts';

import { hasSharedOgImage } from './has-shared-og-image.util.ts';

const HOME_OG_IMAGE_SLUG = 'home';

export const getOgImageSlug = (path: string): string => {
    if (hasSharedOgImage(path)) {
        return DAILY_OG_IMAGE_SLUG;
    }

    const trimmedPath = path.replaceAll(/^\/+|(?<!\/)\/+$/gu, '');

    return isNotEmptyString(trimmedPath) ? trimmedPath.replaceAll('/', '-') : HOME_OG_IMAGE_SLUG;
};
