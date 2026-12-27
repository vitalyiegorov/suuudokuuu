import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { boxLineReductionPageMetadata } from "../../../../technique/metadata/box-line-reduction-page.metadata.ts";
import { BoxLineReductionPage } from "../../../../technique/screen/box-line-reduction-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(boxLineReductionPageMetadata);

export default BoxLineReductionPage;
