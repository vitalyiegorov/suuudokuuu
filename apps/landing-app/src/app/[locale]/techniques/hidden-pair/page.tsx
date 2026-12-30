import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";
import { hiddenPairPageMetadata } from "../../../../technique/metadata/hidden-pair-page.metadata.ts";
import { HiddenPairPage } from "../../../../technique/screen/hidden-pair-page.screen.tsx";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(hiddenPairPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(hiddenPairPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHiddenPairPage = async ({ params }: Props) => (
  <HiddenPairPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedHiddenPairPage;
