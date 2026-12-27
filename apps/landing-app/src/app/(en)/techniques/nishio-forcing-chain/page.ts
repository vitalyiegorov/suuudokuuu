import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { nishioForcingChainPageMetadata } from "../../../../technique/metadata/nishio-forcing-chain-page.metadata.ts";
import { NishioForcingChainPage } from "../../../../technique/screen/nishio-forcing-chain-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(nishioForcingChainPageMetadata);

export default NishioForcingChainPage;
