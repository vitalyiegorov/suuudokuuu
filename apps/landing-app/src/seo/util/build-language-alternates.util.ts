import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import { HREFLANG_DEFAULT_KEY } from "../constant/hreflang-default-key.constant.ts";

import { buildLocaleUrl } from "./build-locale-url.util.ts";
import { getPageLocales } from "./get-page-locales.util.ts";

import type { PageMetadataInterface } from "../interface/page-metadata.interface.ts";

export const buildLanguageAlternates = (
  pageMetadata: Pick<PageMetadataInterface, "path" | "translations">,
): Record<string, string> => ({
  ...Object.fromEntries(
    getPageLocales(pageMetadata).map((locale) => [
      locale,
      buildLocaleUrl(locale, pageMetadata.path),
    ]),
  ),
  [HREFLANG_DEFAULT_KEY]: buildLocaleUrl(DEFAULT_LOCALE, pageMetadata.path),
});
