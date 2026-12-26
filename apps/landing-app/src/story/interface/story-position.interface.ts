import type { StorySceneEnum } from '../enum/story-scene.enum.ts';

export interface StoryPositionInterface {
    readonly index: number;
    readonly scene: StorySceneEnum;
    readonly next: StorySceneEnum;
    readonly hold: number;
    readonly transit: number;
}
