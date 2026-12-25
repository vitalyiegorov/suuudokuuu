export interface ScoredCellsInterface {
    readonly x: number;
    readonly y: number;
    readonly group: number;
    readonly values: readonly number[];
    readonly isWon: boolean;
}
