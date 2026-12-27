import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { xyChainPageMetadata } from "../../../../technique/metadata/xy-chain-page.metadata.ts";
import { XyChainPage } from "../../../../technique/screen/xy-chain-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(xyChainPageMetadata);

export default XyChainPage;
