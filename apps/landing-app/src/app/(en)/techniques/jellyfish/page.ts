import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { jellyfishPageMetadata } from "../../../../technique/metadata/jellyfish-page.metadata.ts";
import { JellyfishPage } from "../../../../technique/screen/jellyfish-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(jellyfishPageMetadata);

export default JellyfishPage;
