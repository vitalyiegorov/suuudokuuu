import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { emptyRectanglePageMetadata } from "../../../../technique/metadata/empty-rectangle-page.metadata.ts";
import { EmptyRectanglePage } from "../../../../technique/screen/empty-rectangle-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(emptyRectanglePageMetadata);

export default EmptyRectanglePage;
