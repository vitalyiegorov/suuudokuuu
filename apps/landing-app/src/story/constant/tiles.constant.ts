import { readAt } from '../util/read-at.util.ts';

import { STORY_BOARD } from './story-board.constant.ts';
import { TILE_COUNT } from './tile-count.constant.ts';
import { TILE_STRIDE } from './tile-stride.constant.ts';

import type { TileInterface } from '../interface/tile.interface.ts';

const FIELD_SIZE = 27;

const FIELD_COLORS_BASE64 =
    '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';
const CHANNELS = 3;
const CHANNEL_MAX = 255;
const DISPLAY_GAMMA = 2.2;
const DEEP = { green: 0.012, blue: 0.06 } as const;
const GILDING = { STRENGTH: 2.5, RED_GAIN: 0.18, GREEN_LOSS: 0.24, BLUE_LOSS: 0.6 } as const;
const SEED_HASH = { INDEX_STEP: 12.9898, SALT_STEP: 78.233, SPREAD: 43758.5453 } as const;

const fieldBytes = Uint8Array.from(atob(FIELD_COLORS_BASE64), character => character.codePointAt(0) ?? 0);

const readChannel = (fieldIndex: number, channel: number): number =>
    (readAt(fieldBytes, fieldIndex * CHANNELS + channel) / CHANNEL_MAX) ** DISPLAY_GAMMA;

const readColor = (fieldIndex: number): TileInterface['color'] => {
    const [red, green, blue] = [readChannel(fieldIndex, 0), readChannel(fieldIndex, 1), readChannel(fieldIndex, 2)];
    const gold = Math.min(1, Math.max(0, (Math.min(red, green) - blue) * GILDING.STRENGTH));

    return {
        red: red * (1 + gold * GILDING.RED_GAIN),
        green: green * (1 - gold * GILDING.GREEN_LOSS) + DEEP.green,
        blue: blue * (1 - gold * GILDING.BLUE_LOSS) + DEEP.blue * (1 - gold)
    };
};

const readSeed = (index: number, salt: number): number => {
    const wave = Math.sin(index * SEED_HASH.INDEX_STEP + salt * SEED_HASH.SALT_STEP) * SEED_HASH.SPREAD;

    return wave - Math.floor(wave);
};

const buildTile = (index: number): TileInterface => {
    const layer = Math.floor(index / STORY_BOARD.CELLS);
    const cell = index % STORY_BOARD.CELLS;
    const x = cell % STORY_BOARD.SIZE;
    const y = Math.floor(cell / STORY_BOARD.SIZE);
    const column = (layer % STORY_BOARD.BOX_SIZE) * STORY_BOARD.SIZE + x;
    const row = Math.floor(layer / STORY_BOARD.BOX_SIZE) * STORY_BOARD.SIZE + y;
    const fieldIndex = row * FIELD_SIZE + column;

    return {
        offset: index * TILE_STRIDE,
        index,
        layer,
        cell,
        x,
        y,
        column,
        row,
        seeds: [readSeed(index, 1), readSeed(index, 2), readSeed(index, 3)],
        color: readColor(fieldIndex)
    };
};

export const TILES: readonly TileInterface[] = Array.from({ length: TILE_COUNT }, (_, index) => buildTile(index));
