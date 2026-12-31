import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  GameStateSerializer,
  TimelineEventKindEnum,
  applyCellEventsToField,
} from "@suuudokuuu/encoder";
import { CellMarkEnum, DifficultyEnum } from "@suuudokuuu/generator";
import {
  BackupService,
  CurrentRunService,
  ProgressLayer,
  SettingsService,
  ThemeEnum,
  initialCurrentRun,
} from "@suuudokuuu/progress";
import { SolutionTechniqueEnum, isSolutionTechnique } from "@suuudokuuu/techniques";
import { makeTestSqlLayer } from "@suuudokuuu/test-kit";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as SqlClient from "effect/sql/SqlClient";
import * as TestClock from "effect/testing/TestClock";

import { isDefined, isNotEmptyArray } from "@rnw-community/shared";

import type { CurrentRunType, SettingsType } from "@suuudokuuu/progress";

const UnratedChallengeLink = "_KGP________9____qXF6FFdMjBWGhJIN-CMqSm5omCUw0KFUm6-t2HxLUAuYMCP-";
const RatedChallengeLink =
  "_OWP________9____qXF6FFdMjBWGhJIN-CMqSm5omCUw0KFUm6-t2HxLUAuYMARgH-IAABCg";
const RatingWireScale = 10;
const LastCellIndex = 54;
const SeedElapsedSeconds = 12;
const SeedScore = 120;
const MillisecondsPerSecond = 1000;
const SeedFinishedAtMs = Date.parse("2026-01-01T12:00:00Z");
const ScreenshotChallengeLink =
  "_KAOADKxQxGAEwAiG0eSR7tZLUwnibscwQ0-A5fIIKC45kkWcIIQQQRgYUgCGSyNYgAAAAAAAAAAAAASWSrfOcD6yrHa0SAMNhPEITYFvbWxiFMlBQUFBQUFBQUFBQUFBQUFCQkFAgICAgICBQIFCQIJCQUFCQkFAgICAgICAgICAgICAgICAgICAgICAgIA";
const ScreenshotHeroLink =
  "_NAOSAVJYEAM4WaEY18qJemkvAF0_HcsDZhmaZa6n5I6jxlnqcegBYaKGkhw0gSDkhKBWDqACAAASIxDDDDDDDDDDDJEA";
const ScreenshotHellLink =
  "_NANgiIAQECyCRBgEDhAFAP1RY0FuHbiU1oT2z8g7VcQxAgGUDBtFscFYLqEhLhQeTN1aZk0KtzRpsVgDUUgC9AHVowXQBeBagBAAAKcohhhhhhhhhhhhhhiBiCBhhkA";
const ScreenshotBoardLink =
  "_NANBKQiWAKJMcGWQQKF9MmsYNZgdFhg0cmmonPDHAvA43KCOMkkaUAE0tJII2Va_vanwQBaEKlCpMQNFEhwwoNKkBY8iOGFSI0mRGkQg4AQAACcIIYYYQYYYQQYYQQQQIQYIYYIYYYY";
const ScreenshotRaceLink =
  "_NAOADKxQxGAEwAiG0eSR7tZLUwniYOGPpKtaw5JuLhT2rJKpIrooppgCnLqGD5If2OD0DOrBEgCCBAQYMIDAgwQIGCBgQQIGEBgwYEECBgj2oAQAACAIIYYYQQQQQQQQQIQQQQQIIQIQIYYYYA";

const screenshotSettings: SettingsType = {
  hasVibration: true,
  hasTimer: true,
  showAreas: true,
  showIdenticalNumbers: true,
  showComboAnimation: true,
  showFilledNumbers: true,
  showActiveCandidates: true,
  showColorMarks: true,
  keepActiveCell: true,
  keepExhaustedDigits: true,
  allowHintsOnHardDifficulties: true,
  isLeftHanded: false,
  calmMode: false,
  motionPreference: "system",
  fontSize: "m",
  language: "en",
  theme: ThemeEnum.BlackAndWhite,
  isDarkColorSchema: true,
  cellMargin: 5,
  lastGameDifficulty: DifficultyEnum.Hell,
  lastGameMaxMistakes: 3,
  lastGameChallengeMode: false,
  lastStatsDifficulty: DifficultyEnum.Easy,
};

const fixturesDirectory = join(import.meta.dirname, "..", "fixtures");
const databasesDirectory = join(fixturesDirectory, "databases");
const screenshotRival = new GameStateSerializer().decodeState(ScreenshotChallengeLink);

const startedRun = (link: string): Partial<CurrentRunType> => {
  const { difficulty, elapsedTime, field, rating, score, techniques, timelineEvents } =
    new GameStateSerializer().decodeState(link);
  const cellTechniques = (techniques ?? []).values();

  return {
    sudokuString: applyCellEventsToField(field, timelineEvents),
    ...(isDefined(difficulty) && { difficulty: Object.values(DifficultyEnum)[difficulty] }),
    rating: rating / RatingWireScale,
    score,
    elapsedTime,
    timelineEvents: timelineEvents.map((event) => {
      const technique =
        event.kind === TimelineEventKindEnum.Cell ? cellTechniques.next().value : null;

      return { ...event, ...(isSolutionTechnique(technique) && { technique }) };
    }),
  };
};

const seedChallengeHistory = Effect.fn("seedChallengeHistory")(function* (
  link: string,
  keepsFinishedRun: boolean,
) {
  const currentRunService = yield* CurrentRunService;
  const rival = new GameStateSerializer().decodeState(link);

  yield* currentRunService.load({
    ...initialCurrentRun,
    sudokuString: applyCellEventsToField(rival.field, rival.timelineEvents),
    difficulty: DifficultyEnum.Newbie,
    rating: rival.rating / RatingWireScale,
    isRatingCeiling: rival.isRatingCeiling,
    maxMistakes: rival.maxMistakes,
    score: SeedScore,
    elapsedTime: SeedElapsedSeconds,
    timelineEvents: [
      {
        kind: TimelineEventKindEnum.Cell,
        cellIndex: LastCellIndex,
        value: 2,
        ts: SeedElapsedSeconds,
        score: SeedScore,
      },
    ],
    challengeTimelineEvents: rival.timelineEvents,
    challengeTime: rival.elapsedTime,
    challengeState: link,
    isChallengeRun: true,
  });
  yield* currentRunService.classifyMove({
    cell: { x: 0, y: 6, value: 2, group: 6 },
    technique: SolutionTechniqueEnum.FullHouse,
  });
  yield* currentRunService.finish(true, true);

  if (!keepsFinishedRun) {
    yield* currentRunService.reset;
  }
});

const seedScreenshot = Effect.fn("seedScreenshot")(function* (
  settings: SettingsType,
  run?: Partial<CurrentRunType>,
) {
  const settingsService = yield* SettingsService;
  const backupService = yield* BackupService;
  const currentRunService = yield* CurrentRunService;

  yield* settingsService.initialize(settings);
  yield* backupService
    .importBackup(readFileSync(join(fixturesDirectory, "screenshot-backup.json"), "utf8"))
    .pipe(Effect.orDie);

  if (isDefined(run)) {
    yield* currentRunService.start({ ...initialCurrentRun, ...run });
  }
});

const fixtures = new Map<string, Effect.Effect<void, never, Layer.Success<typeof ProgressLayer>>>([
  ["unrated-history", seedChallengeHistory(UnratedChallengeLink, false)],
  ["rated-history", seedChallengeHistory(RatedChallengeLink, false)],
  ["rated-result", seedChallengeHistory(RatedChallengeLink, true)],
  ["screenshot", seedScreenshot(screenshotSettings)],
  ["screenshot-hero", seedScreenshot(screenshotSettings, startedRun(ScreenshotHeroLink))],
  [
    "screenshot-hell",
    seedScreenshot(screenshotSettings, {
      ...startedRun(ScreenshotHellLink),
      eliminatedCandidates: {
        "6-1": [7],
        "6-2": [7],
        "5-1": [1],
        "5-4": [1],
        "7-1": [5],
        "7-2": [5],
        "4-5": [1],
        "2-1": [6, 8],
        "2-2": [6, 8],
        "4-4": [6],
      },
    }),
  ],
  [
    "screenshot-board",
    seedScreenshot(screenshotSettings, {
      ...startedRun(ScreenshotBoardLink),
      candidates: {
        "0-3": [2, 9],
        "0-6": [3, 5],
        "2-3": [7, 8],
        "2-7": [7, 8],
        "3-7": [6, 7],
        "3-8": [6, 7],
        "5-3": [2, 8],
        "5-5": [2, 8],
        "6-7": [6, 9],
        "6-8": [4, 6],
        "7-1": [4, 9],
        "7-4": [3, 9],
        "7-5": [3, 9],
        "8-1": [6, 9],
        "8-6": [3, 5],
      },
      cellMarks: {
        "2-3": CellMarkEnum.BLUE,
        "2-7": CellMarkEnum.BLUE,
        "3-7": CellMarkEnum.PURPLE,
        "3-8": CellMarkEnum.PURPLE,
        "5-3": CellMarkEnum.YELLOW,
        "5-5": CellMarkEnum.YELLOW,
        "7-4": CellMarkEnum.ORANGE,
        "7-5": CellMarkEnum.ORANGE,
      },
    }),
  ],
  [
    "screenshot-challenge-live",
    seedScreenshot(screenshotSettings, {
      ...startedRun(ScreenshotRaceLink),
      challengeState: ScreenshotChallengeLink,
      challengeTimelineEvents: screenshotRival.timelineEvents,
      challengeTime: screenshotRival.elapsedTime,
      isChallengeRun: true,
    }),
  ],
  [
    "screenshot-preview",
    seedScreenshot(
      { ...screenshotSettings, hasTimer: false },
      {
        sudokuString:
          "9..172586165.8..7.82756.43.69...8.57..1...3.8..86.7....869...1......6895.39..164.",
        difficulty: DifficultyEnum.Medium,
        rating: 1.5,
        elapsedTime: 74,
      },
    ),
  ],
]);

const writeFixture = Effect.fn("writeFixture")(function* (databasePath: string) {
  const sql = yield* SqlClient.SqlClient;

  yield* sql`UPDATE effect_sql_migrations SET created_at = datetime(${SeedFinishedAtMs / MillisecondsPerSecond}, 'unixepoch')`;
  rmSync(databasePath, { force: true });
  yield* sql`VACUUM INTO ${databasePath}`;
});

const writeFixtures = (directory: string) =>
  Effect.forEach(
    fixtures,
    ([name, seed]) =>
      TestClock.setTime(SeedFinishedAtMs).pipe(
        Effect.andThen(seed),
        Effect.andThen(writeFixture(join(directory, `${name}.db`))),
        Effect.provide([
          ProgressLayer.pipe(Layer.provideMerge(makeTestSqlLayer())),
          TestClock.layer(),
        ]),
      ),
    { concurrency: 1, discard: true },
  );

const readContent = Effect.fn("readContent")(function* (databasePath: string) {
  const sql = yield* SqlClient.SqlClient;

  yield* sql`ATTACH DATABASE ${databasePath} AS inspected`;

  const schema = yield* sql.unsafe(
    "SELECT type, name, sql FROM inspected.sqlite_master ORDER BY type, name",
  );
  const tableNames = yield* sql.unsafe<{ readonly name: string }>(
    "SELECT name FROM inspected.sqlite_master WHERE type = 'table' ORDER BY name",
  );
  const tables = yield* Effect.forEach(
    tableNames,
    ({ name }) => sql.unsafe(`SELECT * FROM inspected."${name}" ORDER BY rowid`),
    {
      concurrency: 1,
    },
  );

  return JSON.stringify([schema, tables]);
}, Effect.provide(makeTestSqlLayer()));

const checkFixtures = Effect.gen(function* () {
  const directory = yield* Effect.acquireRelease(
    Effect.sync(() => mkdtempSync(join(tmpdir(), "seed-database-fixtures-"))),
    (temporaryDirectory) =>
      Effect.sync(() => rmSync(temporaryDirectory, { force: true, recursive: true })),
  );

  yield* writeFixtures(directory);

  const staleFixtures = yield* Effect.filter([...fixtures.keys()], (name) =>
    Effect.map(
      Effect.all(
        [
          readContent(join(directory, `${name}.db`)),
          readContent(join(databasesDirectory, `${name}.db`)),
        ],
        {
          concurrency: 1,
        },
      ),
      ([generated, committed]) => generated !== committed,
    ),
  );

  return yield* isNotEmptyArray(staleFixtures)
    ? Effect.die(
        `Stale seed fixtures: ${staleFixtures.join(", ")}. Regenerate them with bun run --cwd tests/app-tests seed:fixtures`,
      )
    : Effect.void;
});

await Effect.runPromise(
  process.argv.includes("--check")
    ? Effect.scoped(checkFixtures)
    : writeFixtures(databasesDirectory),
);
