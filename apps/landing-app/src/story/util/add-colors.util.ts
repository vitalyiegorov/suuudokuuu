import type { StoryColorInterface } from "../interface/story-color.interface.ts";

export const addColors = (
  first: StoryColorInterface,
  second: StoryColorInterface,
): StoryColorInterface => ({
  red: first.red + second.red,
  green: first.green + second.green,
  blue: first.blue + second.blue,
});
