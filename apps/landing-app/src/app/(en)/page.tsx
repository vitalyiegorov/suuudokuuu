import { HomePage } from '../../home/components/home-page/home-page.tsx';
import { DEFAULT_LOCALE } from '../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../seo/utils/build-page-metadata.util.ts';

import { homePageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(homePageMetadata);

const EnglishHomePage = () => <HomePage locale={DEFAULT_LOCALE} />;

export default EnglishHomePage;
