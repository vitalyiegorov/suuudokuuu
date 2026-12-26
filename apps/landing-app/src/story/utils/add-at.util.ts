import { readAt } from './read-at.util.ts';

export const addAt = (frame: Float32Array, index: number, amount: number): void => {
    frame[index] = readAt(frame, index) + amount;
};
