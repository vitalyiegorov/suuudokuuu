import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { fullHousePageMetadata } from "../../../../technique/metadata/full-house-page.metadata.ts";
import { FullHousePage } from "../../../../technique/screen/full-house-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(fullHousePageMetadata);

const EnglishFullHousePage = () => <FullHousePage locale={DEFAULT_LOCALE} />;

export default EnglishFullHousePage;
