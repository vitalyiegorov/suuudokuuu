import { getI18n } from '@lingui/react/server';

import { DEFAULT_LOCALE } from '../constant/default-locale.constant.ts';
import { SUPPORTED_LOCALES } from '../constant/supported-locales.constant.ts';

import type { LocaleType } from '../type/locale.type.ts';

export const getActiveLocale = (): LocaleType => {
    const activeLocale = getI18n()?.i18n.locale;

    return SUPPORTED_LOCALES.find(locale => locale === activeLocale) ?? DEFAULT_LOCALE;
};
