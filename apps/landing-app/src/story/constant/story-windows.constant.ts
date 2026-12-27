import { STORY_SCENES } from "./story-scenes.constant.ts";

export const STORY_WINDOWS = STORY_SCENES.reduce(
  (sum, { hold, transit }) => sum + hold + transit,
  0,
);
