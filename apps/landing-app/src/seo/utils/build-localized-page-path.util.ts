import { getActiveLocale } from '../../i18n/utils/get-active-locale.util.ts';

import { buildLocalePath } from './build-locale-path.util.ts';
import { getPageLocales } from './get-page-locales.util.ts';

import type { PageMetadataInterface } from '../interfaces/page-metadata.interface.ts';

export const buildLocalizedPagePath = (pageMetadata: Pick<PageMetadataInterface, 'path' | 'translations'>): string => {
    const locale = getActiveLocale();

    return getPageLocales(pageMetadata).includes(locale) ? buildLocalePath(locale, pageMetadata.path) : pageMetadata.path;
};
