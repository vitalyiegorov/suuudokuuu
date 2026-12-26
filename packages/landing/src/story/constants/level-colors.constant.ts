import type { StoryColorInterface } from '../interfaces/story-color.interface';

export const LEVEL_COLORS: readonly StoryColorInterface[] = [
    { red: 0.12, green: 0.62, blue: 1 },
    { red: 0.05, green: 0.2, blue: 1 },
    { red: 0.04, green: 0.7, blue: 0.62 },
    { red: 1, green: 0.72, blue: 0.06 },
    { red: 1, green: 0.175, blue: 0.012 },
    { red: 0.95, green: 0.03, blue: 0.05 },
    { red: 0.24, green: 0.07, blue: 0.86 }
];

export const LEVEL_DROP = 10.5;

export const LEVEL_LAYERS: readonly number[] = [4, 0, 1, 3, 5, 2, 7];

export const ECHO_LAYERS: readonly number[] = [7, 6, 8, 4, 3, 5, 1, 0, 2];
