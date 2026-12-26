import type { LocaleType } from '../../i18n/type/locale.type.ts';

export interface TranslatedPageGroupInterface {
    readonly locales: readonly LocaleType[];
    readonly paths: readonly string[];
}
