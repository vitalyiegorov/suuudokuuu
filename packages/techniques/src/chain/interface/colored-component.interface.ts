import type { ColorType } from '../type/color.type';
import type { CellInterface } from '@suuudokuuu/generator';

export interface ColoredComponentInterface {
    readonly colorsByKey: Map<string, ColorType>;
    readonly cellsByKey: Map<string, CellInterface>;
}
