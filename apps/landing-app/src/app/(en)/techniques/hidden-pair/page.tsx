import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { hiddenPairPageMetadata } from "../../../../technique/metadata/hidden-pair-page.metadata.ts";
import { HiddenPairPage } from "../../../../technique/screen/hidden-pair-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(hiddenPairPageMetadata);

const EnglishHiddenPairPage = () => <HiddenPairPage locale={DEFAULT_LOCALE} />;

export default EnglishHiddenPairPage;
