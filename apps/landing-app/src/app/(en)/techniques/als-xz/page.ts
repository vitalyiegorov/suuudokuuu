import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { alsXzPageMetadata } from "../../../../technique/metadata/als-xz-page.metadata.ts";
import { AlsXzPage } from "../../../../technique/screen/als-xz-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(alsXzPageMetadata);

export default AlsXzPage;
