import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { regionForcingChainPageMetadata } from "../../../../technique/metadata/region-forcing-chain-page.metadata.ts";
import { RegionForcingChainPage } from "../../../../technique/screen/region-forcing-chain-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(regionForcingChainPageMetadata);

export default RegionForcingChainPage;
