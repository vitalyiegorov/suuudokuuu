import { PUZZLE_FORGE_MAX_ATTEMPTS } from '../../forge/constant/puzzle-forge-max-attempts.constant';
import { forgePuzzle } from '../../forge/util/forge-puzzle.util';

import { getDailyDifficulty } from './get-daily-difficulty.util';
import { getDailyPuzzleSeed } from './get-daily-puzzle-seed.util';

import type { ForgedPuzzleInterface } from '../../forge/interface/forged-puzzle.interface';

export const forgeDailyPuzzle = (dateString: string, maxAttempts: number = PUZZLE_FORGE_MAX_ATTEMPTS): ForgedPuzzleInterface =>
    forgePuzzle(getDailyDifficulty(dateString), maxAttempts, getDailyPuzzleSeed(dateString));
