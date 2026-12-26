import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { sashimiXWingPageMetadata } from '../../../../technique/metadata/sashimi-x-wing-page.metadata.ts';
import { SashimiXWingPage } from '../../../../technique/screen/sashimi-x-wing-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sashimiXWingPageMetadata);

export default SashimiXWingPage;
