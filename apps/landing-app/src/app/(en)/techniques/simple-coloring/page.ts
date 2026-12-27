import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { simpleColoringPageMetadata } from "../../../../technique/metadata/simple-coloring-page.metadata.ts";
import { SimpleColoringPage } from "../../../../technique/screen/simple-coloring-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(simpleColoringPageMetadata);

export default SimpleColoringPage;
