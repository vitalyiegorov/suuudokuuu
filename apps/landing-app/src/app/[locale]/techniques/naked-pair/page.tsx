import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";
import { nakedPairPageMetadata } from "../../../../technique/metadata/naked-pair-page.metadata.ts";
import { NakedPairPage } from "../../../../technique/screen/naked-pair-page.screen.tsx";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(nakedPairPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(nakedPairPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedNakedPairPage = async ({ params }: Props) => (
  <NakedPairPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedNakedPairPage;
