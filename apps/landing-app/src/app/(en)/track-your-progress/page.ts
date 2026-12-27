import { trackYourProgressPageMetadata } from "../../../product/metadata/track-your-progress-page.metadata.ts";
import { TrackYourProgressPage } from "../../../product/screen/track-your-progress-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(trackYourProgressPageMetadata);

export default TrackYourProgressPage;
