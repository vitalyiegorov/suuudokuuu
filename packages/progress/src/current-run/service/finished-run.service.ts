import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import * as Clock from 'effect/Clock';
import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Option from 'effect/Option';
import * as Struct from 'effect/Struct';

import { makeAtomically } from '../../@generic/util/make-atomically.util.ts';
import { CompletedGameService } from '../../completed-game/service/completed-game.service.ts';
import { DifficultyStatsService } from '../../difficulty-stats/service/difficulty-stats.service.ts';
import { PlayerStatsService } from '../../player-stats/service/player-stats.service.ts';
import { RunPhaseEnum } from '../enum/run-phase.enum.ts';
import { CurrentRunRepository } from '../repository/current-run.repository.ts';
import { gameStateToString } from '../util/game-state-to-string.util.ts';
import { getDayNumber } from '../util/get-day-number.util.ts';
import { getDayStreak } from '../util/get-day-streak.util.ts';
import { isHintFreeRun } from '../util/is-hint-free-run.util.ts';

import type { DifficultyStatsType } from '../../difficulty-stats/type/difficulty-stats.type.ts';
import type { PlayerStatsType } from '../../player-stats/type/player-stats.type.ts';
import type { CurrentRunType } from '../type/current-run.type.ts';

const addDayNumber = (dayNumbers: readonly number[], dayNumber: number): number[] => {
    if (dayNumbers.includes(dayNumber)) {
        return [...dayNumbers];
    }

    const nextDayNumbers = [...dayNumbers, dayNumber];

    nextDayNumbers.sort((firstDayNumber, secondDayNumber) => firstDayNumber - secondDayNumber);

    return nextDayNumbers;
};

const getFinishedPlayerStats = (playerStats: PlayerStatsType, completedDailyDayNumber: number, nowMs: number): PlayerStatsType => {
    const playedDayNumbers = addDayNumber(playerStats.playedDayNumbers, getDayNumber(nowMs));

    if (completedDailyDayNumber <= 0) {
        return { ...playerStats, playedDayNumbers };
    }

    const dailyCompletedDayNumbers = addDayNumber(playerStats.dailyCompletedDayNumbers, completedDailyDayNumber);
    const dailyBestStreak = Math.max(playerStats.dailyBestStreak, getDayStreak(dailyCompletedDayNumbers, completedDailyDayNumber));

    return { ...playerStats, playedDayNumbers, dailyCompletedDayNumbers, dailyBestStreak };
};

const getLostStats = (stats: DifficultyStatsType, isChallenge: boolean): DifficultyStatsType => ({
    ...stats,
    gamesCompleted: stats.gamesCompleted + 1,
    gamesLost: stats.gamesLost + 1,
    challengesLost: stats.challengesLost + (isChallenge ? 1 : 0)
});

const getWonStats = (stats: DifficultyStatsType, run: CurrentRunType, isChallenge: boolean): DifficultyStatsType => {
    const isHintFree = isHintFreeRun(run);
    const isBestRating = isHintFree && run.rating > stats.bestRating;
    const isBestTime = isHintFree && (stats.bestTime === 0 || run.elapsedTime < stats.bestTime);

    return {
        ...stats,
        gamesCompleted: stats.gamesCompleted + 1,
        averageTime: (stats.averageTime * stats.gamesWon + run.elapsedTime) / (stats.gamesWon + 1),
        bestTime: isBestTime ? run.elapsedTime : stats.bestTime,
        gamesWon: stats.gamesWon + 1,
        gamesWonWithoutMistakes: stats.gamesWonWithoutMistakes + (isHintFree && run.mistakes === 0 ? 1 : 0),
        hardcoreWon: stats.hardcoreWon + (run.maxMistakes === 0 ? 1 : 0),
        challengesWon: stats.challengesWon + (isChallenge ? 1 : 0),
        bestScore: isHintFree ? Math.max(stats.bestScore, run.score) : stats.bestScore,
        bestRating: isBestRating ? run.rating : stats.bestRating,
        isBestRatingCeiling: isBestRating ? run.isRatingCeiling : stats.isBestRatingCeiling
    };
};

export class FinishedRunService extends Context.Service<FinishedRunService>()('@suuudokuuu/progress/FinishedRunService', {
    make: Effect.gen(function* () {
        const atomically = yield* makeAtomically;
        const currentRunRepository = yield* CurrentRunRepository;
        const playerStatsService = yield* PlayerStatsService;
        const difficultyStatsService = yield* DifficultyStatsService;
        const completedGameService = yield* CompletedGameService;

        return {
            record: Effect.fn('FinishedRunService.record')(
                function* (isWon: boolean, isChallenge: boolean) {
                    const nowMs = yield* Clock.currentTimeMillis;

                    yield* currentRunRepository.tick(nowMs);

                    const currentRun = yield* currentRunRepository.get;

                    if (Option.isNone(currentRun) || currentRun.value.phase === RunPhaseEnum.FINISHED) {
                        return;
                    }

                    const run = currentRun.value;
                    const stats = yield* difficultyStatsService.findByDifficulty(run.difficulty);
                    const playerStats = yield* playerStatsService.get;
                    const hasNewPersonalBestScore =
                        isWon && !isChallenge && run.challengeState === '' && isHintFreeRun(run) && run.score > stats.bestScore;

                    yield* currentRunRepository.save({
                        ...run,
                        hasNewPersonalBestScore,
                        phase: RunPhaseEnum.FINISHED
                    });
                    yield* playerStatsService.save(getFinishedPlayerStats(playerStats, isWon ? run.dailyDayNumber : 0, nowMs));
                    yield* difficultyStatsService.save(isWon ? getWonStats(stats, run, isChallenge) : getLostStats(stats, isChallenge));

                    if (isWon) {
                        yield* completedGameService.insert({
                            ...Struct.pick(run, [
                                'difficulty',
                                'rating',
                                'isRatingCeiling',
                                'elapsedTime',
                                'score',
                                'mistakes',
                                'maxMistakes'
                            ]),
                            encodedState: gameStateToString(run, SharedPayloadKindEnum.Handoff),
                            completedAt: nowMs,
                            dailyDayNumber: run.dailyDayNumber > 0 ? run.dailyDayNumber : null
                        });
                    }
                },
                atomically,
                Effect.orDie
            )
        };
    })
}) {
    static readonly layer = Layer.effect(FinishedRunService, FinishedRunService.make).pipe(
        Layer.provide(
            Layer.mergeAll(CurrentRunRepository.layer, PlayerStatsService.layer, DifficultyStatsService.layer, CompletedGameService.layer)
        )
    );
}
