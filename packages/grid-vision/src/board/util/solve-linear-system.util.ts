const SINGULAR_PIVOT = 1e-10;

const findPivotRow = (equations: readonly (readonly number[])[], column: number): number => {
    let pivotRow = column;

    for (let row = column + 1; row < equations.length; row += 1) {
        if (Math.abs(equations[row]?.[column] ?? 0) > Math.abs(equations[pivotRow]?.[column] ?? 0)) {
            pivotRow = row;
        }
    }

    return pivotRow;
};

const eliminateColumn = (equations: number[][], column: number, pivot: readonly number[]): void => {
    for (const [row, equation] of equations.entries()) {
        const factor = (equation[column] ?? 0) / (pivot[column] ?? 0);

        if (row !== column && factor !== 0) {
            for (let entry = column; entry <= equations.length; entry += 1) {
                equation[entry] = (equation[entry] ?? 0) - factor * (pivot[entry] ?? 0);
            }
        }
    }
};

export const solveLinearSystem = (equations: number[][]): number[] | null => {
    for (let column = 0; column < equations.length; column += 1) {
        const pivotRow = findPivotRow(equations, column);

        const pivot = equations[pivotRow];
        const displaced = equations[column];

        if (!pivot || !displaced || Math.abs(pivot[column] ?? 0) < SINGULAR_PIVOT) {
            return null;
        }

        [equations[column], equations[pivotRow]] = [pivot, displaced];
        eliminateColumn(equations, column, pivot);
    }

    return equations.map((equation, row) => (equation[equations.length] ?? 0) / (equation[row] ?? 0));
};
