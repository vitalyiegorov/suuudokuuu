import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { buildTechniquePageNames } from '../../../../techniques/utils/build-technique-page-names.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const xChainPageMetadata: PageMetadataInterface = {
    path: '/techniques/x-chain',
    ...buildTechniquePageNames(SolutionTechniqueEnum.XChain),
    metaTitle: 'X-Chain Sudoku Technique — One Digit, Alternating Links',
    metaDescription:
        'An X-Chain follows one digit through alternating strong and weak links until both ends see the same cell, which lets that candidate be erased there.',
    publishedAt: '2026-08-11T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
    changeFrequency: 'monthly',
    priority: 0.7
};
