import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";
import { xWingPageMetadata } from "../../../../technique/metadata/x-wing-page.metadata.ts";
import { XWingPage } from "../../../../technique/screen/x-wing-page.screen.tsx";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(xWingPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(xWingPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedXWingPage = async ({ params }: Props) => (
  <XWingPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedXWingPage;
