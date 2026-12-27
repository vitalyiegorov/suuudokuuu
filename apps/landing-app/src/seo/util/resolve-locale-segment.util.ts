import { notFound } from "next/navigation";

import { isDefined } from "@rnw-community/shared";

import { SUPPORTED_LOCALES } from "../../i18n/constant/supported-locales.constant.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

export const resolveLocaleSegment = (segment: string): LocaleType => {
  const locale = SUPPORTED_LOCALES.find(
    (supportedLocale) => supportedLocale.toLowerCase() === segment,
  );

  return isDefined(locale) ? locale : notFound();
};
