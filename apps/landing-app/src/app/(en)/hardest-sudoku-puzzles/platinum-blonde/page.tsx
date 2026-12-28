import { platinumBlondePageMetadata } from "../../../../famous-puzzle/metadata/platinum-blonde-page.metadata.ts";
import { PlatinumBlondePage } from "../../../../famous-puzzle/screen/platinum-blonde-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(platinumBlondePageMetadata);

const EnglishPlatinumBlondePage = () => <PlatinumBlondePage locale={DEFAULT_LOCALE} />;

export default EnglishPlatinumBlondePage;
