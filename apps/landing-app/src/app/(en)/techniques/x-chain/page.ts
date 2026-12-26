import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { xChainPageMetadata } from '../../../../technique/metadata/x-chain-page.metadata.ts';
import { XChainPage } from '../../../../technique/screen/x-chain-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(xChainPageMetadata);

export default XChainPage;
