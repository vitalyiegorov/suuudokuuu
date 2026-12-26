import type { WidgetPuzzleInterface } from './widget-puzzle.interface.ts';

export interface WidgetProgressInterface {
    readonly puzzle: Omit<WidgetPuzzleInterface, 'solution'>;
    readonly progress: string;
    readonly candidates: Readonly<Record<string, readonly number[]>>;
    readonly eliminatedCandidates: Readonly<Record<string, readonly number[]>>;
    readonly mistakes: number;
    readonly elapsedSeconds: number;
}
