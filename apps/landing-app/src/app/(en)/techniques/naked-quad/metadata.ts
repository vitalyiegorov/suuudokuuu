import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { buildTechniquePageNames } from '../../../../techniques/utils/build-technique-page-names.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const nakedQuadPageMetadata: PageMetadataInterface = {
    path: '/techniques/naked-quad',
    ...buildTechniquePageNames(SolutionTechniqueEnum.NakedQuad),
    metaTitle: 'Naked Quad Sudoku Technique — Four Cells, Four Candidates',
    metaDescription:
        'A naked quad is four cells in one unit whose candidates use only four digits, reserving those digits for the quad and clearing them from the rest of the unit.',
    publishedAt: '2026-08-11T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
    changeFrequency: 'monthly',
    priority: 0.7
};
