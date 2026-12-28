import { platinumBlondePageMetadata } from "../../../../famous-puzzle/metadata/platinum-blonde-page.metadata.ts";
import { PlatinumBlondePage } from "../../../../famous-puzzle/screen/platinum-blonde-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(platinumBlondePageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(platinumBlondePageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedPlatinumBlondePage = async ({ params }: Props) => (
  <PlatinumBlondePage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPlatinumBlondePage;
