import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { nakedTriplePageMetadata } from '../../../../technique/metadata/naked-triple-page.metadata.ts';
import { NakedTriplePage } from '../../../../technique/screen/naked-triple-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(nakedTriplePageMetadata);

export default NakedTriplePage;
