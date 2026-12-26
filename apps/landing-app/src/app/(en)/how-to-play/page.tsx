import { HowToPlayPage } from '../../../how-to-play/components/how-to-play-page/how-to-play-page.tsx';
import { DEFAULT_LOCALE } from '../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../seo/utils/build-page-metadata.util.ts';

import { howToPlayPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(howToPlayPageMetadata);

const EnglishHowToPlayPage = () => <HowToPlayPage locale={DEFAULT_LOCALE} />;

export default EnglishHowToPlayPage;
