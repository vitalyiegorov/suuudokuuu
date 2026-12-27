import { howToPlayPageMetadata } from "../../../lesson/metadata/how-to-play-page.metadata.ts";
import { HowToPlayPage } from "../../../lesson/screen/how-to-play-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(howToPlayPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(howToPlayPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHowToPlayPage = async ({ params }: Props) => (
  <HowToPlayPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedHowToPlayPage;
