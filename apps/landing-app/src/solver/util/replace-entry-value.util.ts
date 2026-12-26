import { ENTRY_GRID } from '../constant/entry-grid.constant.ts';

export const replaceEntryValue = (entry: string, index: number, character: string): string => {
    if (index < 0 || index >= ENTRY_GRID.CELL_COUNT) {
        return entry;
    }

    return `${entry.slice(0, index)}${character}${entry.slice(index + 1)}`;
};
