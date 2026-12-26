import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { buildTechniquePageNames } from '../../../../techniques/utils/build-technique-page-names.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const hiddenQuadPageMetadata: PageMetadataInterface = {
    path: '/techniques/hidden-quad',
    ...buildTechniquePageNames(SolutionTechniqueEnum.HiddenQuad),
    metaTitle: 'Hidden Quad Sudoku Technique — Finding Four Buried Digits',
    metaDescription:
        'A hidden quad is four digits confined to the same four cells of a unit. Those cells are reserved for the quad, so every other candidate in them can be erased.',
    publishedAt: '2026-08-11T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
    changeFrequency: 'monthly',
    priority: 0.7
};
