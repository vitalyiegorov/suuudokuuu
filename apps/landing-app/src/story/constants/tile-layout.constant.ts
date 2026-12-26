export const BOARD_SIZE = 9;
export const BOARD_CELLS = 81;
export const BOX_SIZE = 3;
export const BOARD_CENTER = 4;
export const FIELD_SIZE = 27;
export const FIELD_CENTER = 13;
export const TILE_COUNT = 729;
export const OPENING_LAYER = 4;
export const LEVEL_COUNT = 7;

export const TILE_STRIDE = 15;

export const TILE_SLOT = {
    PLACE_X: 0,
    PLACE_Y: 1,
    PLACE_Z: 2,
    SCALE: 3,
    TURN_X: 4,
    TURN_Y: 5,
    TURN_Z: 6,
    TURN_W: 7,
    RED: 8,
    GREEN: 9,
    BLUE: 10,
    GLOW: 11,
    DIGIT: 12,
    INK: 13,
    DEPTH: 14
} as const;
