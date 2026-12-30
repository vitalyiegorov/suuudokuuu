import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";
import { hiddenSinglePageMetadata } from "../../../../technique/metadata/hidden-single-page.metadata.ts";
import { HiddenSinglePage } from "../../../../technique/screen/hidden-single-page.screen.tsx";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(hiddenSinglePageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(hiddenSinglePageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHiddenSinglePage = async ({ params }: Props) => (
  <HiddenSinglePage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedHiddenSinglePage;
