import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { nakedQuadPageMetadata } from '../../../../technique/metadata/naked-quad-page.metadata.ts';
import { NakedQuadPage } from '../../../../technique/screen/naked-quad-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(nakedQuadPageMetadata);

export default NakedQuadPage;
