import { TimelineEventKindEnum } from "@suuudokuuu/encoder";

import type { CurrentRunType } from "../type/current-run.type.ts";

export const isHintFreeRun = (run: Pick<CurrentRunType, "timelineEvents">): boolean =>
  run.timelineEvents.every((event) =>
    event.kind === TimelineEventKindEnum.Cell
      ? event.hinted !== true
      : event.kind !== TimelineEventKindEnum.Hint,
  );
