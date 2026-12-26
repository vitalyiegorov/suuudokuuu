import type { FieldMistakeInterface } from './field-mistake.interface.ts';
import type { FieldMoveResultInterface } from './field-move-result.interface.ts';
import type { ScoredCellsInterface } from '@suuudokuuu/generator';

export interface FieldEventMapInterface {
    moveApplied: FieldMoveResultInterface;
    mistake: FieldMistakeInterface;
    completed: ScoredCellsInterface;
}
