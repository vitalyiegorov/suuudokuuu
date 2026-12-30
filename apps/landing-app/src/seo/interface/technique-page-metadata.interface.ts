import type { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import type { TECHNIQUE_LOCALES } from "../../i18n/constant/technique-locales.constant.ts";
import type { PageMetadataInterface } from "./page-metadata.interface.ts";

export interface TechniquePageMetadataInterface extends PageMetadataInterface {
  readonly translations: Required<
    Pick<
      NonNullable<PageMetadataInterface["translations"]>,
      Exclude<(typeof TECHNIQUE_LOCALES)[number], typeof DEFAULT_LOCALE>
    >
  >;
}
