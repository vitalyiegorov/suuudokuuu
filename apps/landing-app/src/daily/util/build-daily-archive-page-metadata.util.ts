import { DAILY_ARCHIVE_DATES } from '../constant/daily-archive-dates.constant.ts';

import { formatDailyMonth } from './format-daily-month.util.ts';

import type { PageMetadataInterface } from '../../seo/interface/page-metadata.interface.ts';

const getMonthDates = (month: string): string[] => DAILY_ARCHIVE_DATES.filter(date => date.startsWith(month));

export const buildDailyArchivePageMetadata = (month: string): PageMetadataInterface => {
    const formattedMonth = formatDailyMonth(month);
    const monthDates = getMonthDates(month);

    return {
        path: `/daily-sudoku/archive/${month}`,
        title: `Daily sudoku archive, ${formattedMonth}`,
        headline: `Daily Sudoku Archive — ${formattedMonth}`,
        metaTitle: `Daily Sudoku Archive ${formattedMonth} — Every Puzzle With Solution`,
        metaDescription: `Every Suuudokuuu daily sudoku from ${formattedMonth}, one page per day with the board, its SE rating, the techniques it needs and a step-by-step solution.`,
        publishedAt: `${monthDates.at(-1) ?? month}T00:00:00.000Z`,
        updatedAt: `${monthDates.at(0) ?? month}T00:00:00.000Z`,
        changeFrequency: 'daily',
        priority: 0.4
    };
};
