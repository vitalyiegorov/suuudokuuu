import { BitInputStream, BitOutputStream } from '@thi.ng/bitstream';

import { isNotEmptyString } from '@rnw-community/shared';

import { BIT_ENCODING } from '../../@generic/constant/bit-encoding.constant.ts';
import { GRID_CELL_COUNT } from '../../@generic/constant/grid-cell-count.constant.ts';
import { GRID_EMPTY_CELL } from '../../@generic/constant/grid-empty-cell.constant.ts';
import { isValidCellIndex } from '../../@generic/util/is-valid-cell-index.util.ts';
import { isValidCellValue } from '../../@generic/util/is-valid-cell-value.util.ts';
import { stringToUint8Array } from '../util/string-to-uint8-array.util.ts';

import type { SolutionStepInterface } from '../../@generic/interface/solution-step.interface.ts';

export class SudokuStringEncoder {
    private readonly bitsPerClue = BIT_ENCODING.cellIndexBits + BIT_ENCODING.valueBits;

    encode(sudokuString: string, steps: SolutionStepInterface[] = []): string {
        if (sudokuString.length !== GRID_CELL_COUNT) {
            return '';
        }

        const initial = this.removeStepsFromSudokuString(sudokuString, steps);

        const out = new BitOutputStream();
        for (let i = 0; i < initial.length; i += 1) {
            const char = initial.charAt(i);
            if (char !== GRID_EMPTY_CELL) {
                out.write(i, BIT_ENCODING.cellIndexBits);
                out.write(parseInt(char, 10), BIT_ENCODING.valueBits);
            }
        }

        return String.fromCharCode(...out.bytes());
    }

    decode(input: string): string {
        if (!isNotEmptyString(input)) {
            return GRID_EMPTY_CELL.repeat(GRID_CELL_COUNT);
        }

        const clues = this.getCluesFromInput(input);

        return Array.from({ length: GRID_CELL_COUNT }, (_, cellIndex) => clues[cellIndex] ?? GRID_EMPTY_CELL).join('');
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
            const index = inputStream.read(BIT_ENCODING.cellIndexBits);
            const value = inputStream.read(BIT_ENCODING.valueBits);

            if (isValidCellValue(value) && isValidCellIndex(index)) {
                clues[index] = value;
            }
        }

        return clues;
    }
}
