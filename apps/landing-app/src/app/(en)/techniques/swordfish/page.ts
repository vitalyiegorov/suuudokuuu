import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { swordfishPageMetadata } from '../../../../technique/metadata/swordfish-page.metadata.ts';
import { SwordfishPage } from '../../../../technique/screen/swordfish-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(swordfishPageMetadata);

export default SwordfishPage;
