import { expect } from "bun:test";

import { describe, it } from "@effect/vitest";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { makeTestSqlLayer } from "@suuudokuuu/test-kit";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as TestClock from "effect/testing/TestClock";

import { CompletedGameRepository } from "../../src/completed-game/repository/completed-game.repository.ts";

const insertedGamesCount = 25;
const maxGamesPerDifficulty = 20;
const completedAtValues = Array.from({ length: insertedGamesCount }, (_, index) => index * 1000);
const firstDailyDayNumber = 20_000;
const baseElapsedTime = 300;
const baseScore = 900;
const nowMs = 1_000_000;
const laterDatedCompletedAtValues = Array.from(
  { length: maxGamesPerDifficulty },
  (_, index) => nowMs + (index + 1) * 1000,
);
const consecutiveWinDates = [nowMs, nowMs + 1, nowMs + 2];

const makeGame = (
  difficulty: DifficultyEnum,
  completedAt: number,
  dailyDayNumber: number | null = null,
) => ({
  difficulty,
  encodedState: `${difficulty}-${completedAt}`,
  rating: 1.5,
  isRatingCeiling: false,
  elapsedTime: baseElapsedTime + completedAt,
  score: baseScore + completedAt,
  mistakes: 0,
  maxMistakes: 3,
  completedAt,
  dailyDayNumber,
});

const RepositoryTestLayer = CompletedGameRepository.layer.pipe(
  Layer.provideMerge(makeTestSqlLayer()),
);

describe("CompletedGameRepository", () => {
  it.effect("keeps the newest games per difficulty, newest first", () =>
    Effect.gen(function* () {
      const completedGameRepository = yield* CompletedGameRepository;

      yield* TestClock.setTime(nowMs);
      yield* Effect.forEach(
        completedAtValues,
        (completedAt) =>
          completedGameRepository.insert(makeGame(DifficultyEnum.Medium, completedAt)),
        { concurrency: 1 },
      );
      yield* completedGameRepository.insert(makeGame(DifficultyEnum.Hell, 0));

      const allGames = yield* completedGameRepository.findAll;

      expect(allGames.filter((game) => game.difficulty === DifficultyEnum.Medium)).toStrictEqual(
        completedAtValues
          .slice(-maxGamesPerDifficulty)
          .toReversed()
          .map((completedAt) => makeGame(DifficultyEnum.Medium, completedAt)),
      );
      expect(allGames.length).toBe(maxGamesPerDifficulty + 1);
      expect(allGames.at(-1)).toStrictEqual(makeGame(DifficultyEnum.Hell, 0));
    }).pipe(Effect.provide(RepositoryTestLayer)),
  );

  it.effect("retains daily results alongside twenty ordinary games per difficulty", () =>
    Effect.gen(function* () {
      const completedGameRepository = yield* CompletedGameRepository;

      yield* TestClock.setTime(nowMs);
      const dailyGame = makeGame(DifficultyEnum.Medium, 0, firstDailyDayNumber);

      yield* completedGameRepository.insert(dailyGame);
      yield* Effect.forEach(
        completedAtValues,
        (completedAt) =>
          completedGameRepository.insert(makeGame(DifficultyEnum.Medium, completedAt)),
        { concurrency: 1 },
      );

      const allGames = yield* completedGameRepository.findAll;

      expect(allGames.length).toBe(maxGamesPerDifficulty + 1);
      expect(allGames.at(-1)).toStrictEqual(dailyGame);
      expect((yield* completedGameRepository.findDailyResults).length).toBe(1);
    }).pipe(Effect.provide(RepositoryTestLayer)),
  );

  it.effect("bulk imports history with the same retention and daily preservation rules", () =>
    Effect.gen(function* () {
      const completedGameRepository = yield* CompletedGameRepository;

      yield* TestClock.setTime(nowMs);
      const dailyGame = makeGame(DifficultyEnum.Medium, 0, firstDailyDayNumber);

      yield* completedGameRepository.insertMany([
        dailyGame,
        ...completedAtValues.map((completedAt) => makeGame(DifficultyEnum.Medium, completedAt)),
        makeGame(DifficultyEnum.Hell, 0),
      ]);
      yield* completedGameRepository.insertMany([]);

      const allGames = yield* completedGameRepository.findAll;

      expect(allGames.length).toBe(maxGamesPerDifficulty + 2);
      expect(allGames.filter((game) => game.dailyDayNumber !== null)).toStrictEqual([dailyGame]);
    }).pipe(Effect.provide(RepositoryTestLayer)),
  );

  it.effect(
    "finds the first result of every daily, newest day first, and skips ordinary games",
    () =>
      Effect.gen(function* () {
        const completedGameRepository = yield* CompletedGameRepository;

        yield* Effect.forEach(
          [
            makeGame(DifficultyEnum.Easy, 1, firstDailyDayNumber),
            makeGame(DifficultyEnum.Medium, 2),
            makeGame(DifficultyEnum.Hard, 3, firstDailyDayNumber + 1),
            makeGame(DifficultyEnum.Hard, 4, firstDailyDayNumber + 1),
          ],
          (game) => completedGameRepository.insert(game),
          { concurrency: 1 },
        );

        expect(yield* completedGameRepository.findDailyResults).toStrictEqual([
          {
            dailyDayNumber: firstDailyDayNumber + 1,
            encodedState: "Hard-3",
            elapsedTime: 303,
            score: 903,
            mistakes: 0,
          },
          {
            dailyDayNumber: firstDailyDayNumber,
            encodedState: "Easy-1",
            elapsedTime: 301,
            score: 901,
            mistakes: 0,
          },
        ]);
      }).pipe(Effect.provide(RepositoryTestLayer)),
  );

  it.effect("keeps a new win when twenty stored games have a later date", () =>
    Effect.gen(function* () {
      const completedGameRepository = yield* CompletedGameRepository;
      const win = makeGame(DifficultyEnum.Medium, nowMs);

      yield* TestClock.setTime(nowMs);
      yield* completedGameRepository.insertMany(
        laterDatedCompletedAtValues.map((completedAt) =>
          makeGame(DifficultyEnum.Medium, completedAt),
        ),
      );
      yield* completedGameRepository.insert(win);

      const allGames = yield* completedGameRepository.findAll;

      expect(allGames.length).toBe(maxGamesPerDifficulty);
      expect(allGames).toContainEqual(win);
    }).pipe(Effect.provide(RepositoryTestLayer)),
  );

  it.effect("keeps every following win while later dated games are trimmed first", () =>
    Effect.gen(function* () {
      const completedGameRepository = yield* CompletedGameRepository;

      yield* TestClock.setTime(nowMs);
      yield* completedGameRepository.insertMany(
        laterDatedCompletedAtValues.map((completedAt) =>
          makeGame(DifficultyEnum.Medium, completedAt),
        ),
      );
      yield* Effect.forEach(
        consecutiveWinDates,
        (completedAt) =>
          TestClock.setTime(completedAt).pipe(
            Effect.andThen(
              completedGameRepository.insert(makeGame(DifficultyEnum.Medium, completedAt)),
            ),
          ),
        { concurrency: 1, discard: true },
      );

      expect(
        (yield* completedGameRepository.findAll).map((game) => game.completedAt),
      ).toStrictEqual([
        ...laterDatedCompletedAtValues.slice(consecutiveWinDates.length).toReversed(),
        ...consecutiveWinDates.toReversed(),
      ]);
    }).pipe(Effect.provide(RepositoryTestLayer)),
  );

  it.effect("does not push out newer games when older games are imported", () =>
    Effect.gen(function* () {
      const completedGameRepository = yield* CompletedGameRepository;
      const newerGames = completedAtValues
        .slice(-maxGamesPerDifficulty)
        .map((completedAt) => makeGame(DifficultyEnum.Medium, completedAt));

      yield* TestClock.setTime(nowMs);
      yield* completedGameRepository.insertMany(newerGames);
      yield* completedGameRepository.insertMany(
        completedAtValues
          .slice(0, -maxGamesPerDifficulty)
          .map((completedAt) => makeGame(DifficultyEnum.Medium, completedAt)),
      );

      expect(yield* completedGameRepository.findAll).toStrictEqual(newerGames.toReversed());
    }).pipe(Effect.provide(RepositoryTestLayer)),
  );
});
