import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { boxLineReductionPageMetadata } from "../../../../technique/metadata/box-line-reduction-page.metadata.ts";
import { BoxLineReductionPage } from "../../../../technique/screen/box-line-reduction-page.screen.tsx";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(boxLineReductionPageMetadata);

const EnglishBoxLineReductionPage = () => <BoxLineReductionPage locale={DEFAULT_LOCALE} />;

export default EnglishBoxLineReductionPage;
