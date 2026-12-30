import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { nakedPairPageMetadata } from "../../../../technique/metadata/naked-pair-page.metadata.ts";
import { NakedPairPage } from "../../../../technique/screen/naked-pair-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(nakedPairPageMetadata);

const EnglishNakedPairPage = () => <NakedPairPage locale={DEFAULT_LOCALE} />;

export default EnglishNakedPairPage;
