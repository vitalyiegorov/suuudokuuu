import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { nakedSinglePageMetadata } from "../../../../technique/metadata/naked-single-page.metadata.ts";
import { NakedSinglePage } from "../../../../technique/screen/naked-single-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(nakedSinglePageMetadata);

const EnglishNakedSinglePage = () => <NakedSinglePage locale={DEFAULT_LOCALE} />;

export default EnglishNakedSinglePage;
