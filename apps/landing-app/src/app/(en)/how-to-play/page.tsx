import { DEFAULT_LOCALE } from "../../../i18n/constant/default-locale.constant.ts";
import { howToPlayPageMetadata } from "../../../lesson/metadata/how-to-play-page.metadata.ts";
import { HowToPlayPage } from "../../../lesson/screen/how-to-play-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(howToPlayPageMetadata);

const EnglishHowToPlayPage = () => <HowToPlayPage locale={DEFAULT_LOCALE} />;

export default EnglishHowToPlayPage;
