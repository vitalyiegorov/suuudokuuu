import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { uniqueRectanglePageMetadata } from '../../../../technique/metadata/unique-rectangle-page.metadata.ts';
import { UniqueRectanglePage } from '../../../../technique/screen/unique-rectangle-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(uniqueRectanglePageMetadata);

export default UniqueRectanglePage;
