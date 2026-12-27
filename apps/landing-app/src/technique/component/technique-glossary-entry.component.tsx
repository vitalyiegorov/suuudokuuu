import { TECHNIQUE_PAGE_PATHS } from '../constant/technique-page-paths.constant.ts';

import { TechniqueLink } from './technique-link.component.tsx';

import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import type { ReactNode } from 'react';

interface Props {
    technique: SolutionTechniqueEnum;
    children: ReactNode;
}

export const TechniqueGlossaryEntry = ({ children, technique }: Props) => (
    <div className="glossary-entry">
        <dt id={TECHNIQUE_PAGE_PATHS[technique].split('/').at(-1)}>
            <TechniqueLink technique={technique} />
        </dt>
        <dd>{children}</dd>
    </div>
);
