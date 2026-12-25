import { describe, expect, it } from 'bun:test';

import { formatGridString } from '../../src/solver/util/format-grid-string.util';
import { parseGridString } from '../../src/solver/util/parse-grid-string.util';

describe('formatGridString', () => {
    it('round-trips with parseGridString', () => {
        const source = '123456789'.repeat(9);
        expect(formatGridString(parseGridString(source))).toBe(source);
    });
});
