import { easterMonsterPageMetadata } from "../../../../famous-puzzle/metadata/easter-monster-page.metadata.ts";
import { EasterMonsterPage } from "../../../../famous-puzzle/screen/easter-monster-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(easterMonsterPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(easterMonsterPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedEasterMonsterPage = async ({ params }: Props) => (
  <EasterMonsterPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedEasterMonsterPage;
