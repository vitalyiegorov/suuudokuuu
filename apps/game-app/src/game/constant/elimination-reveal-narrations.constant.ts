import { msg } from '@lingui/core/macro';
import { getBoxNumber } from '@suuudokuuu/field-core';

import { NarrationFamilyEnum } from '../enum/narration-family.enum.ts';
import { gameFormatChainCandidate } from '../util/game-format-chain-candidate.util.ts';

import type { MessageDescriptor } from '@lingui/core';
import type { ChainCandidateInterface } from '@suuudokuuu/techniques';

type EliminationRevealNarrationType = (valueList: string, revealed: ChainCandidateInterface[]) => MessageDescriptor;

const getLockedCandidatesNarration =
    (isPointing: boolean): EliminationRevealNarrationType =>
    (valueList, revealed) => {
        const [firstCell = { x: 0, y: 0 }, secondCell] = revealed.map(({ cell }) => cell);
        const boxNumber = getBoxNumber(firstCell);
        const rowNumber = firstCell.y + 1;
        const columnNumber = firstCell.x + 1;
        const isRowLine = firstCell.y === secondCell?.y;

        if (isPointing) {
            return isRowLine
                ? msg`In box ${boxNumber}, ${valueList} fits only in the highlighted cells, and they all lie in row ${rowNumber}.`
                : msg`In box ${boxNumber}, ${valueList} fits only in the highlighted cells, and they all lie in column ${columnNumber}.`;
        }

        return isRowLine
            ? msg`In row ${rowNumber}, ${valueList} fits only in the highlighted cells, and they all lie in box ${boxNumber}.`
            : msg`In column ${columnNumber}, ${valueList} fits only in the highlighted cells, and they all lie in box ${boxNumber}.`;
    };

export const eliminationRevealNarrationsConstant: Partial<Record<NarrationFamilyEnum, EliminationRevealNarrationType>> = {
    [NarrationFamilyEnum.POINTING]: getLockedCandidatesNarration(true),
    [NarrationFamilyEnum.BOX_LINE]: getLockedCandidatesNarration(false),
    [NarrationFamilyEnum.FISH]: valueList =>
        msg`In the highlighted base lines, ${valueList} fits only in the highlighted cells, so it is locked into the cover lines.`,
    [NarrationFamilyEnum.WING]: valueList =>
        msg`Whichever way the highlighted pivot cell is solved, one of its pincer cells becomes ${valueList}.`,
    [NarrationFamilyEnum.CHAIN]: (_valueList, revealed) => {
        const ends = revealed.map(gameFormatChainCandidate);
        const [firstEnd = '', lastEnd = firstEnd] = [ends[0], ends.at(-1)];

        return msg`A chain links the highlighted ends, so ${firstEnd} or ${lastEnd} is true.`;
    },
    [NarrationFamilyEnum.COLORING]: valueList =>
        msg`The highlighted cells split into two colors for ${valueList}, and exactly one color holds every ${valueList}.`,
    [NarrationFamilyEnum.UNIQUE_RECTANGLE]: valueList =>
        msg`The highlighted cells would form a deadly pattern of ${valueList} that leaves the puzzle with two solutions.`,
    [NarrationFamilyEnum.BUG]: valueList => msg`The highlighted cells would leave a deadly pattern of ${valueList}.`,
    [NarrationFamilyEnum.FORCING_CHAIN]: () =>
        msg`From the highlighted cells, every possibility is followed until it hits a contradiction or the same result.`,
    [NarrationFamilyEnum.EMPTY_RECTANGLE]: valueList =>
        msg`In the highlighted box, ${valueList} fits only on one row and one column, and the highlighted pair outside the box holds ${valueList} at one end or the other.`,
    [NarrationFamilyEnum.ALMOST_LOCKED_SET]: () =>
        msg`Each highlighted group has one more candidate than cells, and the two groups share a digit that only one of them can hold.`
};
