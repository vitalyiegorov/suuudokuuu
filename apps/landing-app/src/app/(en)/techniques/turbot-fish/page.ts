import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { turbotFishPageMetadata } from '../../../../technique/metadata/turbot-fish-page.metadata.ts';
import { TurbotFishPage } from '../../../../technique/screen/turbot-fish-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(turbotFishPageMetadata);

export default TurbotFishPage;
