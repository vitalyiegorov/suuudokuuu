import { easterMonsterPageMetadata } from "../../../../famous-puzzle/metadata/easter-monster-page.metadata.ts";
import { EasterMonsterPage } from "../../../../famous-puzzle/screen/easter-monster-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(easterMonsterPageMetadata);

export default EasterMonsterPage;
