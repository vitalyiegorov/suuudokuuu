import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import * as Schema from 'effect/Schema';

import { CellTimelineEventSchema } from './cell-timeline-event.schema.ts';

export const TimelineEventSchema = Schema.Union([
    CellTimelineEventSchema,
    Schema.Struct({
        kind: Schema.Literals([TimelineEventKindEnum.Pencil, TimelineEventKindEnum.Mistake]),
        cellIndex: Schema.Number,
        value: Schema.Number,
        ts: Schema.Number
    }),
    Schema.Struct({
        kind: Schema.Literals([
            TimelineEventKindEnum.InputMode,
            TimelineEventKindEnum.AutoCandidates,
            TimelineEventKindEnum.Away,
            TimelineEventKindEnum.Return,
            TimelineEventKindEnum.Pause,
            TimelineEventKindEnum.Resume,
            TimelineEventKindEnum.Screenshot,
            TimelineEventKindEnum.Hint
        ]),
        ts: Schema.Number
    })
]);
