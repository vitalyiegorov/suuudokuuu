import { everestPageMetadata } from "../../../../famous-puzzle/metadata/everest-page.metadata.ts";
import { EverestPage } from "../../../../famous-puzzle/screen/everest-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(everestPageMetadata);

const EnglishEverestPage = () => <EverestPage locale={DEFAULT_LOCALE} />;

export default EnglishEverestPage;
