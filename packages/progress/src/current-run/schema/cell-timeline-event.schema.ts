import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import * as Schema from 'effect/Schema';

export const CellTimelineEventSchema = Schema.Struct({
    kind: Schema.Literal(TimelineEventKindEnum.Cell),
    cellIndex: Schema.Number,
    value: Schema.Number,
    ts: Schema.Number,
    technique: Schema.optionalKey(Schema.Enum(SolutionTechniqueEnum)),
    score: Schema.optionalKey(Schema.Number),
    hinted: Schema.optionalKey(Schema.Boolean)
});
