import { msg, plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { ImportedPuzzleAssessmentKindEnum } from '@suuudokuuu/puzzle-forge';

import { isDefined } from '@rnw-community/shared';

import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';

import type { useImportAssessment } from './use-import-assessment.hook.ts';
import type { MessageDescriptor } from '@lingui/core';

const { fieldGroupHeight, fieldGroupWidth, fieldSize } = defaultSudokuConfig;

const conflictUnits = [
    {
        getUnit: (cellIndex: number) => Math.floor(cellIndex / fieldSize),
        describe: (digit: string, count: number, row: number) => msg`${plural(count, { 2: 'Two', other: '#' })} ${digit}s in row ${row}`
    },
    {
        getUnit: (cellIndex: number) => cellIndex % fieldSize,
        describe: (digit: string, count: number, column: number) =>
            msg`${plural(count, { 2: 'Two', other: '#' })} ${digit}s in column ${column}`
    },
    {
        getUnit: (cellIndex: number) =>
            Math.floor(cellIndex / fieldSize / fieldGroupHeight) * fieldGroupHeight + Math.floor((cellIndex % fieldSize) / fieldGroupWidth),
        describe: (digit: string, count: number, box: number) => msg`${plural(count, { 2: 'Two', other: '#' })} ${digit}s in box ${box}`
    }
];

const getConflictMessage = (puzzleString: string, cellIndexes: readonly number[]): MessageDescriptor => {
    const conflict = conflictUnits
        .flatMap(unit => cellIndexes.map(cellIndex => ({ cellIndex, unit })))
        .map(({ cellIndex, unit }) => ({
            cellIndex,
            count: cellIndexes.filter(
                otherIndex => puzzleString[otherIndex] === puzzleString[cellIndex] && unit.getUnit(otherIndex) === unit.getUnit(cellIndex)
            ).length,
            unit
        }))
        .find(({ count }) => count > 1);

    return isDefined(conflict)
        ? conflict.unit.describe(puzzleString.charAt(conflict.cellIndex), conflict.count, conflict.unit.getUnit(conflict.cellIndex) + 1)
        : msg`These cells conflict`;
};

export const useImportBoardText = ({
    boardAssessed,
    hasDigits,
    isCheckFailed
}: Pick<ReturnType<typeof useImportAssessment>, 'boardAssessed' | 'hasDigits' | 'isCheckFailed'>): string => {
    const { t } = useLingui();

    const getAssessmentText = ({ assessment, puzzleString }: NonNullable<typeof boardAssessed>): string => {
        if (assessment.kind === ImportedPuzzleAssessmentKindEnum.CONFLICT) {
            return t(getConflictMessage(puzzleString, assessment.cellIndexes));
        }
        if (assessment.kind === ImportedPuzzleAssessmentKindEnum.UNIQUE) {
            const difficulty = t(getDifficultyMessage(assessment.difficulty));

            return t`Ready to play · ${difficulty}`;
        }
        if (assessment.kind === ImportedPuzzleAssessmentKindEnum.COMPLETE) {
            return t`This puzzle is already complete`;
        }
        const clueCount = puzzleString.replaceAll('.', '').length;

        return assessment.kind === ImportedPuzzleAssessmentKindEnum.NO_SOLUTION
            ? t`No solution`
            : t({
                  message: plural(clueCount, {
                      one: '# clue · more than one solution',
                      other: '# clues · more than one solution'
                  })
              });
    };
    if (!hasDigits) {
        return t`Enter the printed clues`;
    }
    if (isCheckFailed) {
        return t`This puzzle could not be checked`;
    }

    return isDefined(boardAssessed) ? getAssessmentText(boardAssessed) : t`Checking…`;
};
