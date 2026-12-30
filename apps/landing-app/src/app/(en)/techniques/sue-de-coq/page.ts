import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { sueDeCoqPageMetadata } from "../../../../technique/metadata/sue-de-coq-page.metadata.ts";
import { SueDeCoqPage } from "../../../../technique/screen/sue-de-coq-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(sueDeCoqPageMetadata);

export default SueDeCoqPage;
