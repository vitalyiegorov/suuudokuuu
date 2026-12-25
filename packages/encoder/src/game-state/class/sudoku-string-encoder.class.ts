import { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { GRID_CELL_COUNT } from '../../@generic/constant/grid-cell-count.constant';
import { GRID_EMPTY_CELL } from '../../@generic/constant/grid-empty-cell.constant';
import { isValidCellIndex } from '../../@generic/util/is-valid-cell-index.util';
import { isValidCellValue } from '../../@generic/util/is-valid-cell-value.util';
import { SOLUTION_STEP_FORMAT } from '../../binary-codec/constant/solution-step-format.constant';
import { stringToUint8Array } from '../util/string-to-uint8-array.util';

import type { SolutionStepInterface } from '../../@generic/interface/solution-step.interface';

export class SudokuStringEncoder {
    private readonly bitsPerClue = SOLUTION_STEP_FORMAT.cellIndexBits + SOLUTION_STEP_FORMAT.valueBits;

    encode(sudokuString: string, steps: SolutionStepInterface[] = []): string {
        if (sudokuString.length !== GRID_CELL_COUNT) {
            return '';
        }

        const initial = this.removeStepsFromSudokuString(sudokuString, steps);

        const out = new BitOutputStream();
        for (let i = 0; i < initial.length; i += 1) {
            const char = initial.charAt(i);
            if (char !== GRID_EMPTY_CELL) {
                out.write(i, SOLUTION_STEP_FORMAT.cellIndexBits);
                out.write(parseInt(char, 10), SOLUTION_STEP_FORMAT.valueBits);
            }
        }

        return String.fromCharCode(...out.bytes());
    }

    decode(input: string): string {
        if (!isNotEmptyString(input)) {
            return GRID_EMPTY_CELL.repeat(GRID_CELL_COUNT);
        }

        const clues = this.getCluesFromInput(input);

        let result = '';
        for (let i = 0; i < GRID_CELL_COUNT; i += 1) {
            result += isDefined(clues[i]) ? clues[i].toString() : GRID_EMPTY_CELL;
        }

        return result;
    }

    private removeStepsFromSudokuString(sudokuString: string, solutionSteps: SolutionStepInterface[]): string {
        const chars = sudokuString.split('');

        for (const step of solutionSteps) {
            chars[step.cellIndex] = GRID_EMPTY_CELL;
        }

        return chars.join('');
    }

    private getCluesFromInput(input: string): Record<number, number> {
        const clues: Record<number, number> = {};
        const inputStream = new BitInputStream(stringToUint8Array(input));

        while (inputStream.position + this.bitsPerClue <= inputStream.length) {
            const index = inputStream.read(SOLUTION_STEP_FORMAT.cellIndexBits);
            const value = inputStream.read(SOLUTION_STEP_FORMAT.valueBits);

            if (isValidCellValue(value) && isValidCellIndex(index)) {
                clues[index] = value;
            }
        }

        return clues;
    }
}
