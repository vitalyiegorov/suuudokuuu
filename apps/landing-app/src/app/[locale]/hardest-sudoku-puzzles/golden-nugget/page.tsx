import { goldenNuggetPageMetadata } from "../../../../famous-puzzle/metadata/golden-nugget-page.metadata.ts";
import { GoldenNuggetPage } from "../../../../famous-puzzle/screen/golden-nugget-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(goldenNuggetPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(goldenNuggetPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedGoldenNuggetPage = async ({ params }: Props) => (
  <GoldenNuggetPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedGoldenNuggetPage;
