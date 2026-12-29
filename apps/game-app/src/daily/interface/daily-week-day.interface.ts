import type { DailyWeekDayStateEnum } from "../enum/daily-week-day-state.enum.ts";

export interface DailyWeekDayInterface {
  readonly dayNumber: number;
  readonly isLinkedToNext: boolean;
  readonly isLinkedToPrevious: boolean;
  readonly state: DailyWeekDayStateEnum;
}
