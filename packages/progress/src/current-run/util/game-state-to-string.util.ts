import {
  GameStateSerializer,
  SharedPayloadKindEnum,
  TIMELINE_EVENT_COUNT_LIMIT,
  TimelineEventKindEnum,
} from "@suuudokuuu/encoder";
import { DifficultyEnum, defaultSudokuConfig } from "@suuudokuuu/generator";
import { isNotNull, isNotUndefined } from "effect/Predicate";
import * as Result from "effect/Result";

import { MAX_TIMELINE_TIMESTAMP } from "../constant/max-timeline-timestamp.constant.ts";

import { getTimelineCellTechniques } from "./get-timeline-cell-techniques.util.ts";

import type { CurrentRunType } from "../type/current-run.type.ts";
import type { TimelineEventType } from "../type/timeline-event.type.ts";

const RatingWireScale = 10;
const MillisecondsPerSecond = 1000;

const serializer = new GameStateSerializer();

const shareableEventKinds = new Set<TimelineEventKindEnum>([
  TimelineEventKindEnum.Cell,
  TimelineEventKindEnum.Mistake,
  TimelineEventKindEnum.AutoCandidates,
  TimelineEventKindEnum.Away,
  TimelineEventKindEnum.Return,
  TimelineEventKindEnum.Hint,
]);

const removableEventKinds = [
  TimelineEventKindEnum.Hint,
  TimelineEventKindEnum.Mistake,
  TimelineEventKindEnum.Away,
  TimelineEventKindEnum.Return,
];

const countEventsOfKind = (
  events: readonly TimelineEventType[],
  kind: TimelineEventKindEnum,
): number => events.filter((event) => event.kind === kind).length;

const selectShareableEvents = (events: readonly TimelineEventType[]): Set<TimelineEventType> => {
  const selectedEvents = events.filter((event) => shareableEventKinds.has(event.kind));

  while (selectedEvents.length > TIMELINE_EVENT_COUNT_LIMIT) {
    const counts = removableEventKinds.map((kind) => countEventsOfKind(selectedEvents, kind));
    const mostFrequentKind = removableEventKinds[counts.indexOf(Math.max(...counts))];

    selectedEvents.splice(
      selectedEvents.findIndex((event) => event.kind === mostFrequentKind),
      1,
    );
  }

  return new Set(selectedEvents);
};

const toShareableTimelineEvents = (events: readonly TimelineEventType[]): TimelineEventType[] => {
  const selectedEvents = selectShareableEvents(events);
  const shareableEvents: TimelineEventType[] = [];
  let carriedSeconds = 0;

  for (const event of events) {
    carriedSeconds += event.ts;

    if (selectedEvents.has(event)) {
      const ts = Math.min(carriedSeconds, MAX_TIMELINE_TIMESTAMP);

      shareableEvents.push({ ...event, ts });
      carriedSeconds -= ts;
    }
  }

  const lastShareableEvent = shareableEvents.at(-1);
  if (carriedSeconds > 0 && isNotUndefined(lastShareableEvent)) {
    shareableEvents[shareableEvents.length - 1] = {
      ...lastShareableEvent,
      ts: lastShareableEvent.ts + carriedSeconds,
    };
  }

  return shareableEvents;
};

const getIndexedCandidates = (
  candidates: CurrentRunType["candidates"],
): Record<number, number[]> => {
  const indexedCandidates: Record<number, number[]> = {};

  for (const [cellKey, values] of Object.entries(candidates)) {
    const [y = NaN, x = NaN] = cellKey.split("-").map((part) => parseInt(part, 10));

    indexedCandidates[y * defaultSudokuConfig.fieldSize + x] = [...values];
  }

  return indexedCandidates;
};

export const gameStateToString = (
  gameState: CurrentRunType,
  kind = SharedPayloadKindEnum.Puzzle,
): string => {
  const timelineEvents = toShareableTimelineEvents(gameState.timelineEvents);
  const techniques = getTimelineCellTechniques(timelineEvents);
  const hints = timelineEvents.flatMap((event) =>
    event.kind === TimelineEventKindEnum.Cell ? [event.hinted === true] : [],
  );
  const encodedState = Result.try(() =>
    serializer.encodeState({
      field: gameState.sudokuString,
      timelineEvents,
      ...(techniques.some(isNotNull) && { techniques }),
      ...(hints.includes(true) && { hints }),
      kind,
      maxMistakes: gameState.maxMistakes,
      isChallengeRun: gameState.isChallengeRun,
      score: gameState.score,
      candidates: getIndexedCandidates(gameState.candidates),
      anchorSeconds: Math.floor(gameState.wallClockStartMs / MillisecondsPerSecond),
      pencilCount: countEventsOfKind(gameState.timelineEvents, TimelineEventKindEnum.Pencil),
      screenshotCount: countEventsOfKind(
        gameState.timelineEvents,
        TimelineEventKindEnum.Screenshot,
      ),
      rating: Math.round(gameState.rating * RatingWireScale),
      isRatingCeiling: gameState.isRatingCeiling,
      difficulty: Object.values(DifficultyEnum).indexOf(gameState.difficulty),
    }),
  );

  return Result.getOrElse(encodedState, () => "");
};
