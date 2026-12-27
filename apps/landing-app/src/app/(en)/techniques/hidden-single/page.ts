import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { hiddenSinglePageMetadata } from "../../../../technique/metadata/hidden-single-page.metadata.ts";
import { HiddenSinglePage } from "../../../../technique/screen/hidden-single-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(hiddenSinglePageMetadata);

export default HiddenSinglePage;
