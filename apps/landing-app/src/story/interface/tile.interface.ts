import type { StoryColorInterface } from './story-color.interface.ts';

export interface TileInterface {
    readonly offset: number;
    readonly index: number;
    readonly layer: number;
    readonly cell: number;
    readonly x: number;
    readonly y: number;
    readonly column: number;
    readonly row: number;
    readonly seeds: readonly [number, number, number];
    readonly color: StoryColorInterface;
}
