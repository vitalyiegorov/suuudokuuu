import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";
import { pointingPairPageMetadata } from "../../../../technique/metadata/pointing-pair-page.metadata.ts";
import { PointingPairPage } from "../../../../technique/screen/pointing-pair-page.screen.tsx";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(pointingPairPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(pointingPairPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedPointingPairPage = async ({ params }: Props) => (
  <PointingPairPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPointingPairPage;
