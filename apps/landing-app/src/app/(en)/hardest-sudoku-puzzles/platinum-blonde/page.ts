import { platinumBlondePageMetadata } from "../../../../famous-puzzle/metadata/platinum-blonde-page.metadata.ts";
import { PlatinumBlondePage } from "../../../../famous-puzzle/screen/platinum-blonde-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(platinumBlondePageMetadata);

export default PlatinumBlondePage;
