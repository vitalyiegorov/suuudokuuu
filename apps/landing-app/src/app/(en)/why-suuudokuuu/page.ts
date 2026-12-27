import { whySuuudokuuuPageMetadata } from '../../../product/metadata/why-suuudokuuu-page.metadata.ts';
import { WhySuuudokuuuPage } from '../../../product/screen/why-suuudokuuu-page.screen.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(whySuuudokuuuPageMetadata);

export default WhySuuudokuuuPage;
