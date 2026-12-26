import type { StoryColorInterface } from '../interfaces/story-color.interface.ts';

export const scaleColor = ({ blue, green, red }: StoryColorInterface, weight: number): StoryColorInterface => ({
    red: red * weight,
    green: green * weight,
    blue: blue * weight
});
