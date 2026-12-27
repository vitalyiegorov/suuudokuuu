import { silverPlatePageMetadata } from '../../../../famous-puzzle/metadata/silver-plate-page.metadata.ts';
import { SilverPlatePage } from '../../../../famous-puzzle/screen/silver-plate-page.screen.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(silverPlatePageMetadata);

export default SilverPlatePage;
