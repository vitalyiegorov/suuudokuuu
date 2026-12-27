import { aiEscargotPageMetadata } from "../../../../famous-puzzle/metadata/ai-escargot-page.metadata.ts";
import { AiEscargotPage } from "../../../../famous-puzzle/screen/ai-escargot-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(aiEscargotPageMetadata);

export default AiEscargotPage;
