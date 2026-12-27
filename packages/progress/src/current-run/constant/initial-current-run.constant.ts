import { DifficultyEnum } from '@suuudokuuu/generator';

import { RunPhaseEnum } from '../enum/run-phase.enum.ts';

import type { CurrentRunType } from '../type/current-run.type.ts';

export const initialCurrentRun: CurrentRunType = {
    sudokuString: '',
    difficulty: DifficultyEnum.Newbie,
    rating: 0,
    isRatingCeiling: false,
    score: 0,
    mistakes: 0,
    maxMistakes: 3,
    elapsedTime: 0,
    elapsedRemainderMs: 0,
    clockCheckpointMs: 0,
    phase: RunPhaseEnum.PLAYING,
    showAutoCandidates: false,
    inputMode: 'normal',
    candidates: {},
    eliminatedCandidates: {},
    timelineEvents: [],
    undoneMoves: [],
    challengeTimelineEvents: [],
    challengeState: '',
    challengeTime: 0,
    wallClockStartMs: 0,
    isChallengeRun: false,
    dailyDayNumber: 0,
    hasNewPersonalBestScore: false
};
