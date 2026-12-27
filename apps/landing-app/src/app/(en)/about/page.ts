import { aboutPageMetadata } from "../../../product/metadata/about-page.metadata.ts";
import { AboutPage } from "../../../product/screen/about-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(aboutPageMetadata);

export default AboutPage;
