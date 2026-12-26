import { DEFAULT_LOCALE } from '../../i18n/constant/default-locale.constant.ts';

export const buildLocalePath = (locale: string, path: string): string => {
    if (locale === DEFAULT_LOCALE) {
        return path;
    }

    const localePrefix = `/${locale.toLowerCase()}`;

    return path === '/' ? localePrefix : `${localePrefix}${path}`;
};
