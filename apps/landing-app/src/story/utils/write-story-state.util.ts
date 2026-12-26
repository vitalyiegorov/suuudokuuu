import { StorySceneEnum } from '../enums/story-scene.enum.ts';

import { readLevel } from './read-level.util.ts';
import { readStoryPosition } from './read-story-position.util.ts';

const WORDS_LEAVE = 0.12;
const WORDS_ARRIVE = 0.8;
const FINALE_ARRIVES = 0.56;
const SECOND_STEP_AT = 0.27;
const THIRD_STEP_AT = 0.55;
const STEP_STARTS = [SECOND_STEP_AT, THIRD_STEP_AT] as const;
const HEADER_RETURNS = 0.55;
const MOVED = 0.1;

interface StoryStateInterface {
    readonly windows: number;
    readonly isPlaced: boolean;
    readonly scrolled: number;
}

const write = ({ dataset }: HTMLElement, name: string, value: string): void => {
    if (dataset[name] !== value) {
        dataset[name] = value;
    }
};

const readHeader = (scene: StorySceneEnum, scrolled: number): string => {
    if (scrolled > HEADER_RETURNS) {
        return 'PAST';
    }

    if (scene === StorySceneEnum.DUSK) {
        return 'END';
    }

    return scene === StorySceneEnum.FIELD ? 'TOP' : 'MIDDLE';
};

export const writeStoryState = (section: HTMLElement, { isPlaced, scrolled, windows }: StoryStateInterface): void => {
    const position = readStoryPosition(windows);
    const { hold, transit } = position;
    const scene = transit > 0.5 ? position.next : position.scene;
    const arrival = scene === StorySceneEnum.DUSK ? FINALE_ARRIVES : WORDS_ARRIVE;
    const isResting = transit < WORDS_LEAVE || transit > arrival;
    const isHint = position.scene === StorySceneEnum.HINT;
    const isLevels = position.scene === StorySceneEnum.LEVELS;

    write(section, 'scene', scene);
    write(section, 'words', isResting ? scene : 'NONE');
    write(section, 'step', String(isHint ? 1 + STEP_STARTS.filter(start => hold > start).length : 1));
    write(section, 'level', String(isLevels ? Math.round(readLevel(hold)) : 0));
    write(section, 'placed', String(isPlaced));
    write(document.documentElement, 'story', readHeader(isResting ? scene : StorySceneEnum.CUBE, scrolled));

    if (windows > MOVED) {
        write(section, 'moved', 'true');
    }
};
