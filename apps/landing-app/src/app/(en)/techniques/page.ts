import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";
import { techniquesPageMetadata } from "../../../technique/metadata/techniques-page.metadata.ts";
import { TechniquesPage } from "../../../technique/screen/techniques-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(techniquesPageMetadata);

export default TechniquesPage;
