import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";

import { buildLocalePath } from "./build-locale-path.util.ts";
import { getPageLocales } from "./get-page-locales.util.ts";

import type { PageMetadataInterface } from "../interface/page-metadata.interface.ts";

export const buildLocalizedPagePath = (
  pageMetadata: Pick<PageMetadataInterface, "path" | "translations">,
): string => {
  const locale = getActiveLocale();

  return getPageLocales(pageMetadata).includes(locale)
    ? buildLocalePath(locale, pageMetadata.path)
    : pageMetadata.path;
};
