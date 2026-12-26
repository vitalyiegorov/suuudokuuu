import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { buildTechniquePageNames } from '../../../../techniques/utils/build-technique-page-names.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const finnedSwordfishPageMetadata: PageMetadataInterface = {
    path: '/techniques/finned-swordfish',
    ...buildTechniquePageNames(SolutionTechniqueEnum.FinnedSwordfish),
    metaTitle: 'Finned Swordfish Sudoku Technique — Swordfish With a Fin',
    metaDescription:
        'A Finned Swordfish is a Swordfish pattern with a fin cell that narrows the elimination down to whatever the fin itself can still see.',
    publishedAt: '2026-08-11T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
    changeFrequency: 'monthly',
    priority: 0.7
};
