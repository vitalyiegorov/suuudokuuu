import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { bugPageMetadata } from '../../../../technique/metadata/bug-page.metadata.ts';
import { BugPage } from '../../../../technique/screen/bug-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(bugPageMetadata);

export default BugPage;
