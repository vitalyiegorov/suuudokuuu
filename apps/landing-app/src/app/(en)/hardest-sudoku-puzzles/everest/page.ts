import { everestPageMetadata } from '../../../../famous-puzzle/metadata/everest-page.metadata.ts';
import { EverestPage } from '../../../../famous-puzzle/screen/everest-page.screen.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(everestPageMetadata);

export default EverestPage;
