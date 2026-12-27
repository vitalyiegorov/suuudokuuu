import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { Sudoku, defaultSudokuConfig, getFieldCell } from '@suuudokuuu/generator';

import { isNotEmptyString } from '@rnw-community/shared';

import { classifyTimelineMove } from './classify-timeline-move.util.ts';
import { getTapeTechniqueEvents } from './get-tape-technique-events.util.ts';
import { getTechniqueTier } from './get-technique-tier.util.ts';

import type { ChallengeTechniqueEventInterface } from '../interfaces/challenge-technique-event.interface.ts';
import type { TimelineEventType } from '@suuudokuuu/progress';

export const getRunTechniqueEvents = (events: readonly TimelineEventType[], givens: string): ChallengeTechniqueEventInterface[] => {
    if (!isNotEmptyString(givens)) {
        return getTapeTechniqueEvents(events);
    }

    const sudoku = Sudoku.fromString(givens, defaultSudokuConfig);
    const techniqueEvents: ChallengeTechniqueEventInterface[] = [];
    let cumulativeTime = 0;

    for (const event of events) {
        cumulativeTime += event.ts;

        if (event.kind === TimelineEventKindEnum.Cell) {
            const fieldCell = getFieldCell(sudoku.Field, {
                x: event.cellIndex % defaultSudokuConfig.fieldSize,
                y: Math.floor(event.cellIndex / defaultSudokuConfig.fieldSize)
            });

            if (event.hinted !== true) {
                const technique = event.technique ?? classifyTimelineMove(sudoku, { ...fieldCell, value: event.value });

                techniqueEvents.push({ cumulativeTime, technique, tier: getTechniqueTier(technique) });
            }

            fieldCell.value = event.value;
        }
    }

    return techniqueEvents;
};
