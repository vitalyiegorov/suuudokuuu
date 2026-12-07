import type { DifficultyEnum } from '@suuudokuuu/generator';

export interface WidgetPuzzleInterface {
    readonly difficulty: DifficultyEnum;
    readonly puzzle: string;
    readonly rating: number;
    readonly playUrl: string;
    readonly solution?: string;
    readonly date?: string;
}
