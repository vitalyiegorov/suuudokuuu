import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { remotePairPageMetadata } from "../../../../technique/metadata/remote-pair-page.metadata.ts";
import { RemotePairPage } from "../../../../technique/screen/remote-pair-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(remotePairPageMetadata);

export default RemotePairPage;
