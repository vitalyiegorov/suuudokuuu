import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { DailyResultType } from '@suuudokuuu/progress';

export interface DailyCompletedDayInterface {
    readonly dayNumber: number;
    readonly difficulty: DifficultyEnum | undefined;
    readonly result: DailyResultType | undefined;
}
