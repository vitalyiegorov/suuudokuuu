import type { SolvePathInterface } from './solve-path.interface.ts';
import type { DifficultyEnum } from '@suuudokuuu/generator';

export interface SolverSolutionInterface extends SolvePathInterface {
    readonly kind: 'solved';
    readonly puzzle: string;
    readonly solutionBoard: string;
    readonly difficulty: DifficultyEnum;
    readonly rating: number;
    readonly isRatingCeiling: boolean;
    readonly hardestTechniqueName: string;
    readonly hardestTechniquePath: string;
}
