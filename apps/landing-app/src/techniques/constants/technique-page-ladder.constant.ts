import { techniquesPageMetadata } from '../../app/(en)/techniques/metadata.ts';
import { TECHNIQUE_LADDER } from '../../rating/constants/technique-ladder.constant.ts';

import { TECHNIQUE_PAGE_PATHS } from './technique-page-path.constant.ts';

import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

export const TECHNIQUE_PAGE_LADDER: SolutionTechniqueEnum[] = TECHNIQUE_LADDER.filter(
    technique => TECHNIQUE_PAGE_PATHS[technique] !== techniquesPageMetadata.path
);
