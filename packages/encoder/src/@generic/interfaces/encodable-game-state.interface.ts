import type { DecodedGameStateInterface } from './decoded-game-state.interface';

export type EncodableGameStateInterface = Omit<DecodedGameStateInterface, 'elapsedTime' | 'techniques' | 'hints'> & {
    readonly techniques?: (number | null)[];
    readonly hints?: boolean[];
};
