import { glossaryPageMetadata } from "../../../lesson/metadata/glossary-page.metadata.ts";
import { GlossaryPage } from "../../../lesson/screen/glossary-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(glossaryPageMetadata);

export default GlossaryPage;
