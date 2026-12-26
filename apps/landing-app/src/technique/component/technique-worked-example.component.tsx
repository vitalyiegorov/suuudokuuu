import { TECHNIQUE_NAMES } from '@suuudokuuu/techniques';

import { buildTechniqueExample } from '../util/build-technique-example.util.ts';

import { TechniqueExampleBoard } from './technique-example-board.component.tsx';
import { TechniquePlayableBoard } from './technique-playable-board.component.tsx';

import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import type { ReactNode } from 'react';

interface Props {
    board: string;
    technique: SolutionTechniqueEnum;
    children: ReactNode;
}

export const TechniqueWorkedExample = ({ board, children, technique }: Props) => {
    const example = buildTechniqueExample(board, technique);

    return (
        <TechniquePlayableBoard board={board} technique={technique} techniqueName={TECHNIQUE_NAMES[technique]}>
            <TechniqueExampleBoard example={example}>{children}</TechniqueExampleBoard>
        </TechniquePlayableBoard>
    );
};
