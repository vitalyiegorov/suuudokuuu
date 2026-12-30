import { editorialPolicyPageMetadata } from "../../../product/metadata/editorial-policy-page.metadata.ts";
import { EditorialPolicyPage } from "../../../product/screen/editorial-policy-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(editorialPolicyPageMetadata);

export default EditorialPolicyPage;
