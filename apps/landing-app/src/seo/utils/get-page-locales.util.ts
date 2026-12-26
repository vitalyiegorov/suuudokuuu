import { isDefined } from '@rnw-community/shared';

import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '../constants/site.constant.ts';

import type { PageMetadataInterface } from '../interfaces/page-metadata.interface.ts';
import type { LocaleType } from '../types/locale.type.ts';

export const getPageLocales = ({ translations }: Pick<PageMetadataInterface, 'translations'>): LocaleType[] =>
    SUPPORTED_LOCALES.filter(locale => locale === DEFAULT_LOCALE || isDefined(translations?.[locale]));
