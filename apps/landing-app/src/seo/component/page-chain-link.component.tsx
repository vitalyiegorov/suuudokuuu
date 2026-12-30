import Link from "next/link";

import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";
import { buildLocalizedPagePath } from "../util/build-localized-page-path.util.ts";
import { getPageLocales } from "../util/get-page-locales.util.ts";
import { localizePageMetadata } from "../util/localize-page-metadata.util.ts";

import type { PageMetadataInterface } from "../interface/page-metadata.interface.ts";

interface Props {
  label: string;
  metadata: Pick<PageMetadataInterface, "path" | "title" | "translations">;
}

export const PageChainLink = ({ label, metadata }: Props) => {
  const locale = getActiveLocale();
  const pageLocale = getPageLocales(metadata).includes(locale) ? locale : DEFAULT_LOCALE;

  return (
    <Link
      className="page-chain__link"
      href={buildLocalizedPagePath(metadata)}
      hrefLang={pageLocale}
    >
      <span className="page-chain__label">{label}</span>
      <span className="page-chain__title" lang={pageLocale}>
        {localizePageMetadata(metadata, locale).title}
      </span>
    </Link>
  );
};
