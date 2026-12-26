import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { nakedPairPageMetadata } from '../../../../technique/metadata/naked-pair-page.metadata.ts';
import { NakedPairPage } from '../../../../technique/screen/naked-pair-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(nakedPairPageMetadata);

export default NakedPairPage;
