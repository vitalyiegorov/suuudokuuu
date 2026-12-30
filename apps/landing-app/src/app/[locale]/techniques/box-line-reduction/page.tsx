import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";
import { boxLineReductionPageMetadata } from "../../../../technique/metadata/box-line-reduction-page.metadata.ts";
import { BoxLineReductionPage } from "../../../../technique/screen/box-line-reduction-page.screen.tsx";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(boxLineReductionPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(boxLineReductionPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedBoxLineReductionPage = async ({ params }: Props) => (
  <BoxLineReductionPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedBoxLineReductionPage;
