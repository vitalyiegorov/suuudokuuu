import { easterMonsterPageMetadata } from "../../../../famous-puzzle/metadata/easter-monster-page.metadata.ts";
import { EasterMonsterPage } from "../../../../famous-puzzle/screen/easter-monster-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(easterMonsterPageMetadata);

const EnglishEasterMonsterPage = () => <EasterMonsterPage locale={DEFAULT_LOCALE} />;

export default EnglishEasterMonsterPage;
