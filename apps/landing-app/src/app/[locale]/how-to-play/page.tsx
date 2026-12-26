import { howToPlayPageMetadata } from '../../(en)/how-to-play/metadata.ts';
import { HowToPlayPage } from '../../../how-to-play/components/how-to-play-page/how-to-play-page.tsx';
import { buildLocaleStaticParams } from '../../../seo/utils/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../seo/utils/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../seo/utils/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(howToPlayPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(howToPlayPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHowToPlayPage = async ({ params }: Props) => <HowToPlayPage locale={resolveLocaleSegment((await params).locale)} />;

export default LocalizedHowToPlayPage;
