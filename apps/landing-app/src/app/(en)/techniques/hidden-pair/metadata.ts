import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { buildTechniquePageNames } from '../../../../techniques/utils/build-technique-page-names.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const hiddenPairPageMetadata: PageMetadataInterface = {
    path: '/techniques/hidden-pair',
    ...buildTechniquePageNames(SolutionTechniqueEnum.HiddenPair),
    metaTitle: 'Hidden Pair Sudoku Technique — Finding Two Buried Digits',
    metaDescription:
        'A hidden pair is two digits that fit in only two cells of a unit. Those cells must take the pair, so every other candidate in them is erased. Worked example.',
    publishedAt: '2026-08-11T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
    changeFrequency: 'monthly',
    priority: 0.7
};
