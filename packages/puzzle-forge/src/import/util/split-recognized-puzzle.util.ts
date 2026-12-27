import { defaultSudokuConfig } from '@suuudokuuu/generator';

import type { RecognizedPuzzleInterface } from '../interface/recognized-puzzle.interface.ts';

const cellCount = defaultSudokuConfig.fieldSize ** 2;

export const splitRecognizedPuzzle = (
    { puzzleString, confidences, handwritten }: Pick<RecognizedPuzzleInterface, 'confidences' | 'handwritten' | 'puzzleString'>,
    uncertainConfidence: number
) => {
    if (puzzleString.length !== cellCount || confidences.length !== cellCount || handwritten.length !== cellCount) {
        return null;
    }
    const digits = Array.from(puzzleString);

    return {
        clueString: digits.map((digit, index) => (handwritten[index] === true ? '.' : digit)).join(''),
        entryString: digits.map((digit, index) => (handwritten[index] === true ? digit : '.')).join(''),
        uncertainCellIndexes: digits.flatMap((digit, index) =>
            /[1-9]/u.test(digit) && (confidences[index] ?? 1) < uncertainConfidence ? [index] : []
        )
    };
};
