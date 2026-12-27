import { DAILY_MILLISECONDS_PER_DAY } from '../constant/daily-milliseconds-per-day.constant.ts';

export const getDailyDayNumber = (dateString: string): number =>
    Math.floor(Date.parse(`${dateString}T00:00:00.000Z`) / DAILY_MILLISECONDS_PER_DAY);
