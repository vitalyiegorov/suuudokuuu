import type { WidgetProgressInterface } from './widget-progress.interface';
import type { WidgetPuzzleInterface } from './widget-puzzle.interface';

export interface WidgetGameInterface {
    readonly puzzle: WidgetPuzzleInterface;
    readonly progress?: WidgetProgressInterface;
    readonly key: number;
    readonly focusFirstEditable?: boolean;
}
