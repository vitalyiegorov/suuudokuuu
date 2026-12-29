import { CellMarkEnum } from "@suuudokuuu/generator";
import * as Schema from "effect/Schema";

import { DifficultySchema } from "../../@generic/schema/difficulty.schema.ts";
import { RunPhaseEnum } from "../enum/run-phase.enum.ts";

import { CellTimelineEventSchema } from "./cell-timeline-event.schema.ts";
import { TimelineEventSchema } from "./timeline-event.schema.ts";

const TimelineEventsSchema = Schema.fromJsonString(Schema.Array(TimelineEventSchema));

export const CurrentRunSchema = Schema.Struct({
  sudokuString: Schema.String,
  difficulty: DifficultySchema,
  rating: Schema.Number,
  isRatingCeiling: Schema.BooleanFromBit,
  score: Schema.Number,
  mistakes: Schema.Number,
  maxMistakes: Schema.Number,
  elapsedTime: Schema.Number,
  elapsedRemainderMs: Schema.Number,
  clockCheckpointMs: Schema.Number,
  phase: Schema.Enum(RunPhaseEnum),
  showAutoCandidates: Schema.BooleanFromBit,
  inputMode: Schema.Literals(["normal", "candidate"]),
  candidates: Schema.fromJsonString(Schema.Record(Schema.String, Schema.Array(Schema.Number))),
  eliminatedCandidates: Schema.fromJsonString(
    Schema.Record(Schema.String, Schema.Array(Schema.Number)),
  ),
  cellMarks: Schema.fromJsonString(Schema.Record(Schema.String, Schema.Enum(CellMarkEnum))),
  timelineEvents: TimelineEventsSchema,
  undoneMoves: Schema.fromJsonString(Schema.Array(CellTimelineEventSchema)),
  challengeTimelineEvents: TimelineEventsSchema,
  challengeState: Schema.String,
  challengeTime: Schema.Number,
  wallClockStartMs: Schema.Number,
  isChallengeRun: Schema.BooleanFromBit,
  dailyDayNumber: Schema.Number,
  hasNewPersonalBestScore: Schema.BooleanFromBit,
});
