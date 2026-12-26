import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { buildTechniquePageNames } from '../../../../techniques/utils/build-technique-page-names.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const nakedPairPageMetadata: PageMetadataInterface = {
    path: '/techniques/naked-pair',
    ...buildTechniquePageNames(SolutionTechniqueEnum.NakedPair),
    metaTitle: 'Naked Pair Sudoku Technique — Two Cells, Two Candidates',
    metaDescription:
        'A naked pair is two cells in one unit holding the same two candidates and nothing else, which locks those digits into the pair and clears them from other cells.',
    publishedAt: '2026-08-11T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
    changeFrequency: 'monthly',
    priority: 0.7
};
