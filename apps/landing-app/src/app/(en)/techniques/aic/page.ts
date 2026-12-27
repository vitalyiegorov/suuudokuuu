import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { aicPageMetadata } from "../../../../technique/metadata/aic-page.metadata.ts";
import { AicPage } from "../../../../technique/screen/aic-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(aicPageMetadata);

export default AicPage;
