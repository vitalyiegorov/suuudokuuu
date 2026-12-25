const advanceCombination = <T>(items: readonly T[], combinationIndexes: number[], combination: T[]): boolean => {
    const size = combination.length;
    let position = size - 1;

    while (position >= 0 && combinationIndexes[position] === items.length - size + position) {
        position -= 1;
    }

    if (position < 0) {
        return false;
    }

    let itemIndex = combinationIndexes[position] + 1;

    for (; position < size; position += 1) {
        combinationIndexes[position] = itemIndex;
        combination[position] = items[itemIndex];
        itemIndex += 1;
    }

    return true;
};

export const forEachCombination = <T>(items: readonly T[], size: number, visitCombination: (combination: readonly T[]) => void): void => {
    if (items.length < size) {
        return;
    }

    const combinationIndexes = Array.from({ length: size }, (_, position) => position);
    const combination = items.slice(0, size);
    let hasMoreCombinations = true;

    while (hasMoreCombinations) {
        visitCombination(combination);
        hasMoreCombinations = advanceCombination(items, combinationIndexes, combination);
    }
};

export const getCombinations = <T>(items: readonly T[], size: number): T[][] => {
    const combinations: T[][] = [];

    forEachCombination(items, size, combination => {
        combinations.push([...combination]);
    });

    return combinations;
};
