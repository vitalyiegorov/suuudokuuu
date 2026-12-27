import { StorySceneEnum } from '../enum/story-scene.enum.ts';

import type { StoryColorInterface } from '../interface/story-color.interface.ts';

interface StoryMoodInterface {
    readonly top: StoryColorInterface;
    readonly bottom: StoryColorInterface;
    readonly halo: StoryColorInterface;
    readonly fog: { readonly near: number; readonly far: number };
}

export const STORY_MOODS: Readonly<Record<StorySceneEnum, StoryMoodInterface>> = {
    [StorySceneEnum.FIELD]: {
        top: { red: 0.001, green: 0.003, blue: 0.012 },
        bottom: { red: 0.006, green: 0.005, blue: 0.002 },
        halo: { red: 0.006, green: 0.02, blue: 0.075 },
        fog: { near: 24, far: 46 }
    },
    [StorySceneEnum.CUBE]: {
        top: { red: 0.001, green: 0.002, blue: 0.008 },
        bottom: { red: 0.003, green: 0.006, blue: 0.02 },
        halo: { red: 0.012, green: 0.04, blue: 0.15 },
        fog: { near: 50, far: 110 }
    },
    [StorySceneEnum.BOARD]: {
        top: { red: 0.001, green: 0.002, blue: 0.007 },
        bottom: { red: 0.002, green: 0.005, blue: 0.016 },
        halo: { red: 0.008, green: 0.028, blue: 0.11 },
        fog: { near: 40, far: 96 }
    },
    [StorySceneEnum.HINT]: {
        top: { red: 0.002, green: 0.002, blue: 0.006 },
        bottom: { red: 0.004, green: 0.004, blue: 0.01 },
        halo: { red: 0.03, green: 0.024, blue: 0.05 },
        fog: { near: 36, far: 90 }
    },
    [StorySceneEnum.LEVELS]: {
        top: { red: 0.001, green: 0.001, blue: 0.003 },
        bottom: { red: 0.002, green: 0.001, blue: 0.003 },
        halo: { red: 0.004, green: 0.004, blue: 0.008 },
        fog: { near: 38, far: 84 }
    },
    [StorySceneEnum.DUSK]: {
        top: { red: 0.001, green: 0.002, blue: 0.01 },
        bottom: { red: 0.008, green: 0.004, blue: 0.001 },
        halo: { red: 0.05, green: 0.012, blue: 0.004 },
        fog: { near: 26, far: 52 }
    }
};
