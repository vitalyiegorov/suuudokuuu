import { StorySceneEnum } from '../enums/story-scene.enum.ts';

export const STORY_SCENES = [
    { scene: StorySceneEnum.FIELD, hold: 0.3, transit: 0.75 },
    { scene: StorySceneEnum.CUBE, hold: 0.6, transit: 0.55 },
    { scene: StorySceneEnum.BOARD, hold: 0.8, transit: 0.45 },
    { scene: StorySceneEnum.HINT, hold: 1.6, transit: 0.45 },
    { scene: StorySceneEnum.LEVELS, hold: 2.9, transit: 0.75 },
    { scene: StorySceneEnum.DUSK, hold: 0.4, transit: 0 }
] as const;

export const STORY_WINDOWS = STORY_SCENES.reduce((sum, { hold, transit }) => sum + hold + transit, 0);
