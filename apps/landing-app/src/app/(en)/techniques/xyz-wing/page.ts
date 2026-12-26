import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { xyzWingPageMetadata } from '../../../../technique/metadata/xyz-wing-page.metadata.ts';
import { XyzWingPage } from '../../../../technique/screen/xyz-wing-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(xyzWingPageMetadata);

export default XyzWingPage;
