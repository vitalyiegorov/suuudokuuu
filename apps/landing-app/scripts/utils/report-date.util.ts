const MILLISECONDS_PER_DAY = 86_400_000;
const WINDOW_DAYS = 28;

export interface DateRangeInterface {
    start: string;
    end: string;
}

export const shiftDate = (date: Date, days: number): Date => new Date(date.getTime() + days * MILLISECONDS_PER_DAY);

export const toIsoDay = (date: Date): string => date.toISOString().slice(0, 10);

export const buildDateRange = (endDate: Date): DateRangeInterface => ({
    start: toIsoDay(shiftDate(endDate, 1 - WINDOW_DAYS)),
    end: toIsoDay(endDate)
});
