import { BOX_SIZE } from '../constants/tile-layout.constant';

export const readBand = (line: number): number => Math.floor(line / BOX_SIZE);
