import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { sashimiSwordfishPageMetadata } from '../../../../technique/metadata/sashimi-swordfish-page.metadata.ts';
import { SashimiSwordfishPage } from '../../../../technique/screen/sashimi-swordfish-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sashimiSwordfishPageMetadata);

export default SashimiSwordfishPage;
