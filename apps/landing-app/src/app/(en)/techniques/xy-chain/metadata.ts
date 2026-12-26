import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { buildTechniquePageNames } from '../../../../techniques/utils/build-technique-page-names.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const xyChainPageMetadata: PageMetadataInterface = {
    path: '/techniques/xy-chain',
    ...buildTechniquePageNames(SolutionTechniqueEnum.XYChain),
    metaTitle: 'XY-Chain Sudoku Technique — A Chain of Bivalue Cells',
    metaDescription:
        'An XY-Chain links bivalue cells end to end so the two chain endpoints agree on one candidate, letting it be erased from every cell both endpoints see.',
    publishedAt: '2026-08-11T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
    changeFrequency: 'monthly',
    priority: 0.7
};
