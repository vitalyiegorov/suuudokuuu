import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { hiddenTriplePageMetadata } from '../../../../technique/metadata/hidden-triple-page.metadata.ts';
import { HiddenTriplePage } from '../../../../technique/screen/hidden-triple-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(hiddenTriplePageMetadata);

export default HiddenTriplePage;
