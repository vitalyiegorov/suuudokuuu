import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const PAGE_DATE_LOCALE = "en-GB";

const PAGE_DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
};

export const formatPageDate = (isoDate: string, locale: LocaleType): string =>
  new Intl.DateTimeFormat(
    locale === DEFAULT_LOCALE ? PAGE_DATE_LOCALE : locale,
    PAGE_DATE_FORMAT_OPTIONS,
  ).format(new Date(isoDate));
