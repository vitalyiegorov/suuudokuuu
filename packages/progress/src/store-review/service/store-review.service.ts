import * as Clock from 'effect/Clock';
import * as Context from 'effect/Context';
import * as Duration from 'effect/Duration';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Option from 'effect/Option';
import * as SqlClient from 'effect/sql/SqlClient';

import { CurrentRunService } from '../../current-run/service/current-run.service.ts';
import { isHintFreeRun } from '../../current-run/util/is-hint-free-run.util.ts';
import { DifficultyStatsService } from '../../difficulty-stats/service/difficulty-stats.service.ts';
import { StoreReviewRepository } from '../repository/store-review.repository.ts';

const minimumGamesWon = 3;
const requestIntervalMs = Duration.toMillis('120 days');

export class StoreReviewService extends Context.Service<StoreReviewService>()('@suuudokuuu/progress/StoreReviewService', {
    make: Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        const currentRunService = yield* CurrentRunService;
        const difficultyStatsService = yield* DifficultyStatsService;
        const storeReviewRepository = yield* StoreReviewRepository;

        return {
            claimAfterWin: Effect.fn('StoreReviewService.claimAfterWin')(
                function* (appVersion: string) {
                    const nowMs = yield* Clock.currentTimeMillis;
                    const currentRun = yield* currentRunService.get;
                    const difficultyStats = yield* difficultyStatsService.findAll;
                    const lastRequest = yield* storeReviewRepository.findLastRequest;
                    const gamesWon = difficultyStats.reduce((total, stats) => total + stats.gamesWon, 0);
                    const isThrottled = Option.exists(
                        lastRequest,
                        request => request.appVersion === appVersion || nowMs - request.requestedAt < requestIntervalMs
                    );

                    if (!Option.exists(currentRun, isHintFreeRun) || isThrottled || gamesWon < minimumGamesWon) {
                        return false;
                    }

                    yield* storeReviewRepository.replaceLastRequest({ requestedAt: nowMs, appVersion });

                    return true;
                },
                effect => sql.withTransaction(effect),
                Effect.orDie
            )
        };
    })
}) {
    static readonly layer = Layer.effect(StoreReviewService, StoreReviewService.make).pipe(
        Layer.provide(Layer.mergeAll(CurrentRunService.layer, DifficultyStatsService.layer, StoreReviewRepository.layer))
    );
}
