import { kolkPageMetadata } from '../../../../famous-puzzle/metadata/kolk-page.metadata.ts';
import { KolkPage } from '../../../../famous-puzzle/screen/kolk-page.screen.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(kolkPageMetadata);

export default KolkPage;
