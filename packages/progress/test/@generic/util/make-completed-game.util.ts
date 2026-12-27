import { DifficultyEnum } from '@suuudokuuu/generator';

import type { CompletedGameType } from '../../../src/completed-game/type/completed-game.type.ts';

export const makeCompletedGame = (completedAt: number): CompletedGameType => ({
    difficulty: DifficultyEnum.Medium,
    encodedState: `game-${completedAt}`,
    rating: 2.5,
    isRatingCeiling: false,
    elapsedTime: 300,
    score: 1200,
    mistakes: 0,
    maxMistakes: 3,
    completedAt,
    dailyDayNumber: null
});
