import { TechniqueLink } from '../../technique/component/technique-link.component.tsx';
import { TECHNIQUE_PAGE_PATHS } from '../../technique/constant/technique-page-paths.constant.ts';

import { GlossaryEntry } from './glossary-entry.component.tsx';

import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import type { ReactNode } from 'react';

interface Props {
    technique: SolutionTechniqueEnum;
    children: ReactNode;
}

export const TechniqueGlossaryEntry = ({ children, technique }: Props) => (
    <GlossaryEntry id={TECHNIQUE_PAGE_PATHS[technique].split('/').at(-1)} term={<TechniqueLink technique={technique} />}>
        {children}
    </GlossaryEntry>
);
