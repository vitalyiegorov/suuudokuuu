import { termsOfUsePageMetadata } from "../../../product/metadata/terms-of-use-page.metadata.ts";
import { TermsOfUsePage } from "../../../product/screen/terms-of-use-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(termsOfUsePageMetadata);

export default TermsOfUsePage;
