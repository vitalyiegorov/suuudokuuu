import { isDefined } from "@rnw-community/shared";

import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import { SUPPORTED_LOCALES } from "../../i18n/constant/supported-locales.constant.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";
import type { PageMetadataInterface } from "../interface/page-metadata.interface.ts";

export const getPageLocales = ({
  translations,
}: Pick<PageMetadataInterface, "translations">): LocaleType[] =>
  SUPPORTED_LOCALES.filter(
    (locale) => locale === DEFAULT_LOCALE || isDefined(translations?.[locale]),
  );
