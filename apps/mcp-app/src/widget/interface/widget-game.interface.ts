import type { WidgetProgressInterface } from './widget-progress.interface.ts';
import type { WidgetPuzzleInterface } from './widget-puzzle.interface.ts';

export interface WidgetGameInterface {
    readonly puzzle: WidgetPuzzleInterface;
    readonly progress?: WidgetProgressInterface;
    readonly key: number;
    readonly focusFirstEditable?: boolean;
}
