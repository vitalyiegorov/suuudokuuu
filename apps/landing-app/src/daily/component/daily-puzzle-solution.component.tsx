import Link from 'next/link';

import { isPositiveNumber } from '@rnw-community/shared';

import { PuzzleBoard } from '../../puzzle/component/puzzle-board.component.tsx';
import { SolvePathList } from '../../solver/component/solve-path-list.component.tsx';
import { solverPageMetadata } from '../../solver/metadata/solver-page.metadata.ts';

import type { SolvePathInterface } from '../../solver/interface/solve-path.interface.ts';

interface Props {
    formattedDate: string;
    revealedCellCount: number;
    solutionString: string;
    steps: SolvePathInterface['steps'];
}

export const DailyPuzzleSolution = ({ formattedDate, revealedCellCount, solutionString, steps }: Props) => {
    const proofSentence = isPositiveNumber(revealedCellCount) ? (
        <>
            The placements and eliminations below are proved by named techniques, in the order the engine found them, except at{' '}
            {revealedCellCount} points where no implemented technique makes progress and the step says it fills that cell from the verified
            solution instead.
        </>
    ) : (
        <>Every placement and elimination below is proved by a named technique, in the order the engine found them.</>
    );

    return (
        <>
            <h2>Step-by-step solution</h2>
            <p>
                {proofSentence} Each technique links to its guide. Stuck on a different puzzle? The{' '}
                <Link href={solverPageMetadata.path}>step-by-step solver</Link> narrates any grid you paste.
            </p>
            <details>
                <summary>Show all {steps.length} steps</summary>
                <SolvePathList steps={steps} />
            </details>
            <details>
                <summary>Show the completed grid</summary>
                <PuzzleBoard givens={solutionString}>The completed grid for {formattedDate}.</PuzzleBoard>
            </details>
        </>
    );
};
