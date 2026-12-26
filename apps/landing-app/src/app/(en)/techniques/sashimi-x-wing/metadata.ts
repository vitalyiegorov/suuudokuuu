import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { buildTechniquePageNames } from '../../../../techniques/utils/build-technique-page-names.util.ts';

import type { PageMetadataInterface } from '../../../../seo/interfaces/page-metadata.interface.ts';

export const sashimiXWingPageMetadata: PageMetadataInterface = {
    path: '/techniques/sashimi-x-wing',
    ...buildTechniquePageNames(SolutionTechniqueEnum.SashimiXWing),
    metaTitle: 'Sashimi X-Wing Sudoku Technique — X-Wing Minus a Corner',
    metaDescription:
        'A Sashimi X-Wing is a finned X-Wing where one base line keeps only its fin, and the pattern still forces the same eliminations as a clean X-Wing.',
    publishedAt: '2026-08-11T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
    changeFrequency: 'monthly',
    priority: 0.7
};
