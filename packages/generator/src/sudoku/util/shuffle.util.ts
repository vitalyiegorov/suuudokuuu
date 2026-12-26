import type { SeededRandomType } from '@suuudokuuu/solver-core';

export const shuffle = (numbers: readonly number[], random: SeededRandomType): number[] => {
    const clone = numbers.slice();

    for (let i = clone.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        const swapped = clone[i] ?? 0;

        clone[i] = clone[j] ?? 0;
        clone[j] = swapped;
    }

    return clone;
};
