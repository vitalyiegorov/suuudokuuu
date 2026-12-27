import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { HomePage } from "../../home/screen/home-page.screen.tsx";
import { buildLocaleStaticParams } from "../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(homePageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(homePageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHomePage = async ({ params }: Props) => (
  <HomePage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedHomePage;
