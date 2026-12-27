import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { hiddenQuadPageMetadata } from "../../../../technique/metadata/hidden-quad-page.metadata.ts";
import { HiddenQuadPage } from "../../../../technique/screen/hidden-quad-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(hiddenQuadPageMetadata);

export default HiddenQuadPage;
