import type { StoryColorInterface } from '../interfaces/story-color.interface';

export const addColors = (first: StoryColorInterface, second: StoryColorInterface): StoryColorInterface => ({
    red: first.red + second.red,
    green: first.green + second.green,
    blue: first.blue + second.blue
});
