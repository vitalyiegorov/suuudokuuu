import { everestPageMetadata } from "../../../../famous-puzzle/metadata/everest-page.metadata.ts";
import { EverestPage } from "../../../../famous-puzzle/screen/everest-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(everestPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(everestPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedEverestPage = async ({ params }: Props) => (
  <EverestPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedEverestPage;
