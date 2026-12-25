import type { CellInterface } from '../interface/cell.interface';

export const getCellKey = (cell: Pick<CellInterface, 'x' | 'y'>): string => `${cell.y}-${cell.x}`;
