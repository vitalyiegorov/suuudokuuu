import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";
import { nakedSinglePageMetadata } from "../../../../technique/metadata/naked-single-page.metadata.ts";
import { NakedSinglePage } from "../../../../technique/screen/naked-single-page.screen.tsx";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(nakedSinglePageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(nakedSinglePageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedNakedSinglePage = async ({ params }: Props) => (
  <NakedSinglePage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedNakedSinglePage;
