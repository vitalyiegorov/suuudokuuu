import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { twoStringKitePageMetadata } from '../../../../technique/metadata/two-string-kite-page.metadata.ts';
import { TwoStringKitePage } from '../../../../technique/screen/two-string-kite-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(twoStringKitePageMetadata);

export default TwoStringKitePage;
