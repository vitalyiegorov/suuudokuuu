import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { xWingPageMetadata } from "../../../../technique/metadata/x-wing-page.metadata.ts";
import { XWingPage } from "../../../../technique/screen/x-wing-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(xWingPageMetadata);

const EnglishXWingPage = () => <XWingPage locale={DEFAULT_LOCALE} />;

export default EnglishXWingPage;
