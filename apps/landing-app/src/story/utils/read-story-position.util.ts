import { isDefined } from '@rnw-community/shared';

import { STORY_SCENES } from '../constants/story-timeline.constant.ts';
import { StorySceneEnum } from '../enums/story-scene.enum.ts';

import { clampUnit } from './story-math.util.ts';

import type { StoryPositionInterface } from '../interfaces/story-position.interface.ts';

export const readStoryPosition = (windows: number): StoryPositionInterface => {
    let start = 0;

    for (const [index, { hold, scene, transit }] of STORY_SCENES.entries()) {
        const next = STORY_SCENES[index + 1];

        if (!isDefined(next) || windows < start + hold + transit) {
            return {
                index,
                scene,
                next: next?.scene ?? scene,
                hold: clampUnit((windows - start) / hold),
                transit: transit === 0 ? 0 : clampUnit((windows - start - hold) / transit)
            };
        }

        start += hold + transit;
    }

    return { index: 0, scene: StorySceneEnum.FIELD, next: StorySceneEnum.CUBE, hold: 0, transit: 0 };
};
