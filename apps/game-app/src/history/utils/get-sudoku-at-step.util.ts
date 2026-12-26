import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { getCellKey } from '@suuudokuuu/field-core';
import { Sudoku, defaultSudokuConfig, getFieldCell } from '@suuudokuuu/generator';
import { getTimelineCellTechniques } from '@suuudokuuu/progress';
import { TechniqueManager, interactiveTechniqueOrder } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { getTimelineCellSteps } from '../../game/utils/get-timeline-cell-steps.util.ts';

import { getReplayTimeline } from './get-replay-timeline.util.ts';

import type { SolutionStepInterface } from '@suuudokuuu/encoder';
import type { CurrentRunType } from '@suuudokuuu/progress';
import type { MoveClassificationInterface } from '@suuudokuuu/techniques';

export const getSudokuAtStep = (gameState: CurrentRunType, currentStep: number) => {
    const { events, givens } = getReplayTimeline(gameState);
    const sudoku = Sudoku.fromString(givens, defaultSudokuConfig);

    const steps = getTimelineCellSteps(events);
    const storedTechniques = getTimelineCellTechniques(events);
    const effectiveStep = Math.min(currentStep, steps.length);
    const isHintedMove =
        effectiveStep > 0 && events.filter(event => event.kind === TimelineEventKindEnum.Cell)[effectiveStep - 1]?.hinted === true;
    let elapsedTime = 0;
    let highlightedCellKey = '';
    let solutionStep: SolutionStepInterface | null = null;
    let moveClassification: MoveClassificationInterface | null = null;

    for (const [i, step] of steps.slice(0, effectiveStep).entries()) {
        const position = {
            x: step.cellIndex % defaultSudokuConfig.fieldSize,
            y: Math.floor(step.cellIndex / defaultSudokuConfig.fieldSize)
        };
        const fieldCell = getFieldCell(sudoku.Field, position);

        if (i === effectiveStep - 1) {
            const cell = { ...fieldCell, value: step.value };
            const storedTechnique = storedTechniques[i];

            moveClassification = isDefined(storedTechnique)
                ? { technique: storedTechnique, value: cell.value }
                : new TechniqueManager(sudoku).identifyMove(cell, interactiveTechniqueOrder);
        }

        fieldCell.value = step.value;
        elapsedTime += step.ts;
        highlightedCellKey = getCellKey(position);
        solutionStep = step;
    }

    return { sudoku, highlightedCellKey, elapsedTime, solutionStep, moveClassification, isHintedMove };
};
