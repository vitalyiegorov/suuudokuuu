import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { skyscraperPageMetadata } from "../../../../technique/metadata/skyscraper-page.metadata.ts";
import { SkyscraperPage } from "../../../../technique/screen/skyscraper-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(skyscraperPageMetadata);

export default SkyscraperPage;
