import { homePageMetadata } from '../(en)/metadata.ts';
import { HomePage } from '../../home/components/home-page/home-page.tsx';
import { buildLocaleStaticParams } from '../../seo/utils/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../seo/utils/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../seo/utils/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(homePageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(homePageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHomePage = async ({ params }: Props) => <HomePage locale={resolveLocaleSegment((await params).locale)} />;

export default LocalizedHomePage;
