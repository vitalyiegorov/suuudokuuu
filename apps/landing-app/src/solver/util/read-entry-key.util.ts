import { ENTRY_DIGIT_PATTERN } from '../constant/entry-digit-pattern.constant.ts';
import { ENTRY_GRID } from '../constant/entry-grid.constant.ts';

const CLEAR_KEYS = new Set(['0', 'Backspace', 'Delete']);

export const readEntryKey = (key: string): string | null => {
    if (ENTRY_DIGIT_PATTERN.test(key)) {
        return key;
    }

    return CLEAR_KEYS.has(key) ? ENTRY_GRID.BLANK_CHARACTER : null;
};
