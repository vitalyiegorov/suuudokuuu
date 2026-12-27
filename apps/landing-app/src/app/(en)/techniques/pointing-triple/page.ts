import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { pointingTriplePageMetadata } from '../../../../technique/metadata/pointing-triple-page.metadata.ts';
import { PointingTriplePage } from '../../../../technique/screen/pointing-triple-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(pointingTriplePageMetadata);

export default PointingTriplePage;
