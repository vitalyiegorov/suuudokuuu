import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { xyWingPageMetadata } from '../../../../technique/metadata/xy-wing-page.metadata.ts';
import { XyWingPage } from '../../../../technique/screen/xy-wing-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(xyWingPageMetadata);

export default XyWingPage;
