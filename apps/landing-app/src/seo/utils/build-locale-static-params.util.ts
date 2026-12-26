import { DEFAULT_LOCALE } from '../constants/site.constant.ts';

import { getPageLocales } from './get-page-locales.util.ts';

import type { PageMetadataInterface } from '../interfaces/page-metadata.interface.ts';

export const buildLocaleStaticParams = (pageMetadata: Pick<PageMetadataInterface, 'translations'>): { locale: string }[] =>
    getPageLocales(pageMetadata)
        .filter(locale => locale !== DEFAULT_LOCALE)
        .map(locale => ({ locale: locale.toLowerCase() }));
