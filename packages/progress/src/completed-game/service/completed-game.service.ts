import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';

import { CompletedGameRepository } from '../repository/completed-game.repository';

import type { CompletedGameType } from '../type/completed-game.type';

const getCompletedGameKey = (game: CompletedGameType) => `${game.difficulty}:${game.completedAt}:${game.encodedState}`;

export class CompletedGameService extends Context.Service<CompletedGameService>()('@suuudokuuu/progress/CompletedGameService', {
    make: Effect.gen(function* () {
        const completedGameRepository = yield* CompletedGameRepository;

        return {
            findAll: completedGameRepository.findAll,
            findDailyResults: completedGameRepository.findDailyResults,
            insert: completedGameRepository.insert,
            merge: Effect.fn('CompletedGameService.merge')(function* (games: readonly CompletedGameType[]) {
                const localGameKeys = new Set((yield* completedGameRepository.findAll).map(getCompletedGameKey));

                yield* completedGameRepository.insertMany(
                    [...new Map(games.map(game => [getCompletedGameKey(game), game])).values()]
                        .reverse()
                        .filter(game => !localGameKeys.has(getCompletedGameKey(game)))
                );
            })
        };
    })
}) {
    static readonly layer = Layer.effect(CompletedGameService, CompletedGameService.make).pipe(
        Layer.provide(CompletedGameRepository.layer)
    );
}
