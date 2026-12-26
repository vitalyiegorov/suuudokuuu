import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { buildTechniquePageNames } from '../../../../techniques/utils/build-technique-page-names.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const jellyfishPageMetadata: PageMetadataInterface = {
    path: '/techniques/jellyfish',
    ...buildTechniquePageNames(SolutionTechniqueEnum.Jellyfish),
    metaTitle: 'Jellyfish Sudoku Technique — The Four-Line Fish',
    metaDescription:
        'A Jellyfish extends X-Wing and Swordfish to four lines: a digit confined to the same four columns across four rows is erased everywhere else in those columns.',
    publishedAt: '2026-08-11T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
    changeFrequency: 'monthly',
    priority: 0.7
};
