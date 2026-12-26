import { isNotEmptyString } from '@rnw-community/shared';

import { hasSharedOgImage } from './has-shared-og-image.util.ts';

const HOME_OG_IMAGE_SLUG = 'home';

const DAILY_OG_IMAGE_SLUG = 'daily-sudoku';

export const getOgImageSlug = (path: string): string => {
    if (hasSharedOgImage(path)) {
        return DAILY_OG_IMAGE_SLUG;
    }

    const trimmedPath = path.replaceAll(/^\/+|(?<!\/)\/+$/gu, '');

    return isNotEmptyString(trimmedPath) ? trimmedPath.replaceAll('/', '-') : HOME_OG_IMAGE_SLUG;
};
