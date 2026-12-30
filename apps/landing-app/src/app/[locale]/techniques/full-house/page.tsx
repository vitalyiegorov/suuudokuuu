import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";
import { fullHousePageMetadata } from "../../../../technique/metadata/full-house-page.metadata.ts";
import { FullHousePage } from "../../../../technique/screen/full-house-page.screen.tsx";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(fullHousePageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(fullHousePageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedFullHousePage = async ({ params }: Props) => (
  <FullHousePage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedFullHousePage;
