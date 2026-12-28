import { aiEscargotPageMetadata } from "../../../../famous-puzzle/metadata/ai-escargot-page.metadata.ts";
import { AiEscargotPage } from "../../../../famous-puzzle/screen/ai-escargot-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(aiEscargotPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(aiEscargotPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedAiEscargotPage = async ({ params }: Props) => (
  <AiEscargotPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedAiEscargotPage;
