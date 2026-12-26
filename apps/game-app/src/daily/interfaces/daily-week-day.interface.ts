import type { DailyWeekDayStateEnum } from '../enums/daily-week-day-state.enum.ts';
import type { DifficultyEnum } from '@suuudokuuu/generator';

export interface DailyWeekDayInterface {
    readonly dayNumber: number;
    readonly difficulty: DifficultyEnum | undefined;
    readonly isLinkedToNext: boolean;
    readonly isLinkedToPrevious: boolean;
    readonly state: DailyWeekDayStateEnum;
}
