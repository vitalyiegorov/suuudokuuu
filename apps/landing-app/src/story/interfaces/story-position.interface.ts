import type { StorySceneEnum } from '../enums/story-scene.enum';

export interface StoryPositionInterface {
    readonly index: number;
    readonly scene: StorySceneEnum;
    readonly next: StorySceneEnum;
    readonly hold: number;
    readonly transit: number;
}
