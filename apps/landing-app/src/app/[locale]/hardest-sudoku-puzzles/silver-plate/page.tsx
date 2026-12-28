import { silverPlatePageMetadata } from "../../../../famous-puzzle/metadata/silver-plate-page.metadata.ts";
import { SilverPlatePage } from "../../../../famous-puzzle/screen/silver-plate-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(silverPlatePageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(silverPlatePageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedSilverPlatePage = async ({ params }: Props) => (
  <SilverPlatePage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedSilverPlatePage;
