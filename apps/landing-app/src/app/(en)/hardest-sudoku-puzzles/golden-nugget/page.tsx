import { goldenNuggetPageMetadata } from "../../../../famous-puzzle/metadata/golden-nugget-page.metadata.ts";
import { GoldenNuggetPage } from "../../../../famous-puzzle/screen/golden-nugget-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(goldenNuggetPageMetadata);

const EnglishGoldenNuggetPage = () => <GoldenNuggetPage locale={DEFAULT_LOCALE} />;

export default EnglishGoldenNuggetPage;
