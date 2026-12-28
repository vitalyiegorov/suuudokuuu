import { kolkPageMetadata } from "../../../../famous-puzzle/metadata/kolk-page.metadata.ts";
import { KolkPage } from "../../../../famous-puzzle/screen/kolk-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(kolkPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(kolkPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedKolkPage = async ({ params }: Props) => (
  <KolkPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedKolkPage;
