const RightToLeftLocales = new Set<string>(['ar', 'ur']);

export const i18nIsRightToLeftLocale = (locale: string): boolean => RightToLeftLocales.has(locale);
