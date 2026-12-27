import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { wWingPageMetadata } from "../../../../technique/metadata/w-wing-page.metadata.ts";
import { WWingPage } from "../../../../technique/screen/w-wing-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(wWingPageMetadata);

export default WWingPage;
