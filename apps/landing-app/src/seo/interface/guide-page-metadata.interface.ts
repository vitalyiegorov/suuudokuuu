import type { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import type { GUIDE_LOCALES } from "../../i18n/constant/guide-locales.constant.ts";
import type { PageMetadataInterface } from "./page-metadata.interface.ts";

export interface GuidePageMetadataInterface extends PageMetadataInterface {
  readonly translations: Required<
    Pick<
      NonNullable<PageMetadataInterface["translations"]>,
      Exclude<(typeof GUIDE_LOCALES)[number], typeof DEFAULT_LOCALE>
    >
  >;
}
