import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { finnedXWingPageMetadata } from "../../../../technique/metadata/finned-x-wing-page.metadata.ts";
import { FinnedXWingPage } from "../../../../technique/screen/finned-x-wing-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(finnedXWingPageMetadata);

export default FinnedXWingPage;
