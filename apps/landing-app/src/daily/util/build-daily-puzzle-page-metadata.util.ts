import { getDailyDifficulty } from '@suuudokuuu/puzzle-forge';

import { DIFFICULTY_NAMES } from '../../difficulty/constant/difficulty-names.constant.ts';

import { formatDailyDate } from './format-daily-date.util.ts';

import type { PageMetadataInterface } from '../../seo/interface/page-metadata.interface.ts';

export const buildDailyPuzzlePageMetadata = (date: string): PageMetadataInterface => {
    const formattedDate = formatDailyDate(date);
    const difficultyName = DIFFICULTY_NAMES[getDailyDifficulty(date)];

    return {
        path: `/daily-sudoku/${date}`,
        title: `Daily sudoku, ${formattedDate}`,
        headline: `Daily Sudoku for ${formattedDate}`,
        metaTitle: `Daily Sudoku ${formattedDate} — ${difficultyName} Puzzle With Solution`,
        metaDescription: `The ${difficultyName.toLowerCase()} daily sudoku for ${formattedDate}: play it online, see its SE rating and the techniques it needs, and step through the full solution.`,
        publishedAt: `${date}T00:00:00.000Z`,
        updatedAt: `${date}T00:00:00.000Z`,
        changeFrequency: 'yearly',
        priority: 0.5
    };
};
