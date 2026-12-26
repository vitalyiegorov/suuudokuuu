import { TECHNIQUE_NAMES } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { PageChain } from '../../../seo/components/page-chain/page-chain.tsx';
import { TECHNIQUE_PAGE_LADDER } from '../../constants/technique-page-ladder.constant.ts';
import { TECHNIQUE_PAGE_PATHS } from '../../constants/technique-page-path.constant.ts';

import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

interface Props {
    readonly technique: SolutionTechniqueEnum;
}

export const TechniqueNavigation = ({ technique }: Props) => {
    const techniqueIndex = TECHNIQUE_PAGE_LADDER.indexOf(technique);
    const previousTechnique = TECHNIQUE_PAGE_LADDER[techniqueIndex - 1];
    const nextTechnique = TECHNIQUE_PAGE_LADDER[techniqueIndex + 1];

    return (
        <PageChain
            ariaLabel="Technique difficulty chain"
            nextLabel="Continue to"
            previousLabel="Previous technique"
            {...(isDefined(previousTechnique) && {
                previous: { path: TECHNIQUE_PAGE_PATHS[previousTechnique], title: TECHNIQUE_NAMES[previousTechnique] }
            })}
            {...(isDefined(nextTechnique) && {
                next: { path: TECHNIQUE_PAGE_PATHS[nextTechnique], title: TECHNIQUE_NAMES[nextTechnique] }
            })}
        />
    );
};
