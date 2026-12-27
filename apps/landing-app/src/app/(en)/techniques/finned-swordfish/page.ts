import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { finnedSwordfishPageMetadata } from '../../../../technique/metadata/finned-swordfish-page.metadata.ts';
import { FinnedSwordfishPage } from '../../../../technique/screen/finned-swordfish-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(finnedSwordfishPageMetadata);

export default FinnedSwordfishPage;
