import * as Schema from 'effect/Schema';

const GRID_TEXT_MAX_LENGTH = 2000;

export const gridTextSchema = Schema.String.check(Schema.isMaxLength(GRID_TEXT_MAX_LENGTH));
