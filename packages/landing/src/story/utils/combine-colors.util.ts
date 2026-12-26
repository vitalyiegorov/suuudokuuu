import type { StoryColorInterface } from '../interfaces/story-color.interface';

export const combineColors = (
    first: StoryColorInterface,
    firstWeight: number,
    second: StoryColorInterface,
    secondWeight: number
): StoryColorInterface => ({
    red: first.red * firstWeight + second.red * secondWeight,
    green: first.green * firstWeight + second.green * secondWeight,
    blue: first.blue * firstWeight + second.blue * secondWeight
});
