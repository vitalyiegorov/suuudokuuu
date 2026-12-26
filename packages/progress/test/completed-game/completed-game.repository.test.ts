import { describe, it } from '@effect/vitest';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { makeTestSqlLayer } from '@suuudokuuu/test-kit';
import { assert } from 'chai';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';

import { CompletedGameRepository } from '../../src/completed-game/repository/completed-game.repository';

const insertedGamesCount = 25;
const maxGamesPerDifficulty = 20;
const completedAtValues = Array.from({ length: insertedGamesCount }, (_, index) => index * 1000);
const firstDailyDayNumber = 20_000;
const baseElapsedTime = 300;
const baseScore = 900;

const makeGame = (difficulty: DifficultyEnum, completedAt: number, dailyDayNumber: number | null = null) => ({
    difficulty,
    encodedState: `${difficulty}-${completedAt}`,
    rating: 1.5,
    isRatingCeiling: false,
    elapsedTime: baseElapsedTime + completedAt,
    score: baseScore + completedAt,
    mistakes: 0,
    maxMistakes: 3,
    completedAt,
    dailyDayNumber
});

const RepositoryTestLayer = CompletedGameRepository.layer.pipe(Layer.provideMerge(makeTestSqlLayer()));

describe('CompletedGameRepository', () => {
    it.effect('keeps the newest games per difficulty, newest first', () =>
        Effect.gen(function* () {
            const completedGameRepository = yield* CompletedGameRepository;

            yield* Effect.forEach(
                completedAtValues,
                completedAt => completedGameRepository.insert(makeGame(DifficultyEnum.Medium, completedAt)),
                { concurrency: 1 }
            );
            yield* completedGameRepository.insert(makeGame(DifficultyEnum.Hell, 0));

            const allGames = yield* completedGameRepository.findAll;

            assert.deepStrictEqual(
                allGames.filter(game => game.difficulty === DifficultyEnum.Medium),
                completedAtValues
                    .slice(-maxGamesPerDifficulty)
                    .toReversed()
                    .map(completedAt => makeGame(DifficultyEnum.Medium, completedAt))
            );
            assert.strictEqual(allGames.length, maxGamesPerDifficulty + 1);
            assert.deepStrictEqual(allGames.at(-1), makeGame(DifficultyEnum.Hell, 0));
        }).pipe(Effect.provide(RepositoryTestLayer))
    );

    it.effect('retains daily results alongside twenty ordinary games per difficulty', () =>
        Effect.gen(function* () {
            const completedGameRepository = yield* CompletedGameRepository;
            const dailyGame = makeGame(DifficultyEnum.Medium, 0, firstDailyDayNumber);

            yield* completedGameRepository.insert(dailyGame);
            yield* Effect.forEach(
                completedAtValues,
                completedAt => completedGameRepository.insert(makeGame(DifficultyEnum.Medium, completedAt)),
                { concurrency: 1 }
            );

            const allGames = yield* completedGameRepository.findAll;

            assert.strictEqual(allGames.length, maxGamesPerDifficulty + 1);
            assert.deepStrictEqual(allGames.at(-1), dailyGame);
            assert.strictEqual((yield* completedGameRepository.findDailyResults).length, 1);
        }).pipe(Effect.provide(RepositoryTestLayer))
    );

    it.effect('bulk imports history with the same retention and daily preservation rules', () =>
        Effect.gen(function* () {
            const completedGameRepository = yield* CompletedGameRepository;
            const dailyGame = makeGame(DifficultyEnum.Medium, 0, firstDailyDayNumber);

            yield* completedGameRepository.insertMany([
                dailyGame,
                ...completedAtValues.map(completedAt => makeGame(DifficultyEnum.Medium, completedAt)),
                makeGame(DifficultyEnum.Hell, 0)
            ]);
            yield* completedGameRepository.insertMany([]);

            const allGames = yield* completedGameRepository.findAll;

            assert.strictEqual(allGames.length, maxGamesPerDifficulty + 2);
            assert.deepStrictEqual(
                allGames.filter(game => game.dailyDayNumber !== null),
                [dailyGame]
            );
        }).pipe(Effect.provide(RepositoryTestLayer))
    );

    it.effect('finds the first result of every daily, newest day first, and skips ordinary games', () =>
        Effect.gen(function* () {
            const completedGameRepository = yield* CompletedGameRepository;

            yield* Effect.forEach(
                [
                    makeGame(DifficultyEnum.Easy, 1, firstDailyDayNumber),
                    makeGame(DifficultyEnum.Medium, 2),
                    makeGame(DifficultyEnum.Hard, 3, firstDailyDayNumber + 1),
                    makeGame(DifficultyEnum.Hard, 4, firstDailyDayNumber + 1)
                ],
                game => completedGameRepository.insert(game),
                { concurrency: 1 }
            );

            assert.deepStrictEqual(yield* completedGameRepository.findDailyResults, [
                { dailyDayNumber: firstDailyDayNumber + 1, encodedState: 'Hard-3', elapsedTime: 303, score: 903, mistakes: 0 },
                { dailyDayNumber: firstDailyDayNumber, encodedState: 'Easy-1', elapsedTime: 301, score: 901, mistakes: 0 }
            ]);
        }).pipe(Effect.provide(RepositoryTestLayer))
    );
});
