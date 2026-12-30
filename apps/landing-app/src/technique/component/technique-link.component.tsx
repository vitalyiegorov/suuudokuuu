import Link from "next/link";

import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { getPageLocales } from "../../seo/util/get-page-locales.util.ts";
import { localizePageMetadata } from "../../seo/util/localize-page-metadata.util.ts";
import { TECHNIQUE_PAGES } from "../constant/technique-pages.constant.ts";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

interface Props {
  technique: SolutionTechniqueEnum;
}

export const TechniqueLink = ({ technique }: Props) => {
  const page = TECHNIQUE_PAGES[technique];
  const locale = getActiveLocale();
  const { title } = localizePageMetadata(page, locale);

  return getPageLocales(page).includes(locale) ? (
    <Link href={buildLocalizedPagePath(page)}>{title}</Link>
  ) : (
    <Link href={page.path} hrefLang={DEFAULT_LOCALE} lang={DEFAULT_LOCALE}>
      <bdi>{title}</bdi>
    </Link>
  );
};
