import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { HomePage } from "../../home/screen/home-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(homePageMetadata);

const EnglishHomePage = () => <HomePage locale={DEFAULT_LOCALE} />;

export default EnglishHomePage;
