import { forEachCombination } from './for-each-combination.util';

export const getCombinations = <T>(items: readonly T[], size: number): T[][] => {
    const combinations: T[][] = [];

    forEachCombination(items, size, combination => {
        combinations.push([...combination]);
    });

    return combinations;
};
