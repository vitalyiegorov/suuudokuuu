import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { pointingPairPageMetadata } from "../../../../technique/metadata/pointing-pair-page.metadata.ts";
import { PointingPairPage } from "../../../../technique/screen/pointing-pair-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(pointingPairPageMetadata);

const EnglishPointingPairPage = () => <PointingPairPage locale={DEFAULT_LOCALE} />;

export default EnglishPointingPairPage;
