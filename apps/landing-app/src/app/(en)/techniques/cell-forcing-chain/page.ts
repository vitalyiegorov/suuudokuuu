import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { cellForcingChainPageMetadata } from '../../../../technique/metadata/cell-forcing-chain-page.metadata.ts';
import { CellForcingChainPage } from '../../../../technique/screen/cell-forcing-chain-page.screen.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(cellForcingChainPageMetadata);

export default CellForcingChainPage;
