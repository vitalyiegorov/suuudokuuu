import { goldenNuggetPageMetadata } from "../../../../famous-puzzle/metadata/golden-nugget-page.metadata.ts";
import { GoldenNuggetPage } from "../../../../famous-puzzle/screen/golden-nugget-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(goldenNuggetPageMetadata);

export default GoldenNuggetPage;
