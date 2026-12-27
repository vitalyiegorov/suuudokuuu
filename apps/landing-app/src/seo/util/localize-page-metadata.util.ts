import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";
import type { PageMetadataInterface } from "../interface/page-metadata.interface.ts";

export const localizePageMetadata = <
  PageMetadata extends Pick<PageMetadataInterface, "translations">,
>(
  pageMetadata: PageMetadata,
  locale: LocaleType,
): PageMetadata =>
  locale === DEFAULT_LOCALE
    ? pageMetadata
    : { ...pageMetadata, ...pageMetadata.translations?.[locale] };
