import { kolkPageMetadata } from "../../../../famous-puzzle/metadata/kolk-page.metadata.ts";
import { KolkPage } from "../../../../famous-puzzle/screen/kolk-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(kolkPageMetadata);

const EnglishKolkPage = () => <KolkPage locale={DEFAULT_LOCALE} />;

export default EnglishKolkPage;
