import { describe, expect, it } from 'bun:test';

import { getFieldCell } from '@suuudokuuu/generator';

import { SolutionTechniqueEnum } from '../../src/@generic/enum/solution-technique.enum';
import { canSee } from '../../src/@generic/util/can-see.util';
import { createEliminationResults } from '../../src/@generic/util/create-elimination-results.util';
import { createPlacementResult } from '../../src/@generic/util/create-placement-result.util';
import { forEachCombination } from '../../src/@generic/util/for-each-combination.util';
import { getBivalueCells } from '../../src/@generic/util/get-bivalue-cells.util';
import { getCommonPeerEliminations } from '../../src/@generic/util/get-common-peer-eliminations.util';
import { getIndexedCell } from '../../src/@generic/util/get-indexed-cell.util';
import { getSearchEliminationValues } from '../../src/@generic/util/get-search-elimination-values.util';
import { getSearchScope } from '../../src/@generic/util/get-search-scope.util';
import { getUniqueCells } from '../../src/@generic/util/get-unique-cells.util';
import { getUniqueValues } from '../../src/@generic/util/get-unique-values.util';
import { hasSameCandidates } from '../../src/@generic/util/has-same-candidates.util';
import { isSameCell } from '../../src/@generic/util/is-same-cell.util';
import { isForcedPlacement } from '../../src/technique-manager/util/is-forced-placement.util';

import { BLANK_FIELD } from './constant/blank-field.constant';
import { createCandidateContextFromMap } from './util/create-candidate-context-from-map.util';

describe('technique helpers', () => {
    it('creates placement and elimination results', () => {
        expect.assertions(2);

        const cell = getFieldCell(BLANK_FIELD, { x: 0, y: 0 });

        expect(createPlacementResult(SolutionTechniqueEnum.NakedSingle, cell, 1, [cell])).toEqual({
            technique: SolutionTechniqueEnum.NakedSingle,
            cell,
            value: 1,
            kind: 'placement',
            eliminations: [],
            reasonCells: [cell]
        });
        expect(createEliminationResults(SolutionTechniqueEnum.NakedPair, [{ cell, value: 2 }], [cell])).toEqual([
            {
                technique: SolutionTechniqueEnum.NakedPair,
                cell,
                value: 2,
                kind: 'elimination',
                eliminations: [{ cell, value: 2 }],
                reasonCells: [cell]
            }
        ]);
    });

    it('finds combinations, unique values, and unique cells', () => {
        expect.assertions(3);

        const firstCell = getFieldCell(BLANK_FIELD, { x: 0, y: 0 });
        const cells = [firstCell, getFieldCell(BLANK_FIELD, { x: 1, y: 0 }), firstCell];
        const combinations: number[][] = [];

        forEachCombination([1, 2, 3], 2, combination => {
            combinations.push([...combination]);
        });

        expect(combinations).toEqual([
            [1, 2],
            [1, 3],
            [2, 3]
        ]);
        expect(getUniqueValues([3, 1, 3, 2])).toEqual([1, 2, 3]);
        expect(getUniqueCells(cells).map(cell => `${cell.y}:${cell.x}`)).toEqual(['0:0', '0:1']);
    });

    it('answers peer and candidate questions', () => {
        expect.assertions(6);

        const context = createCandidateContextFromMap([0, 0, [1, 2]], [0, 1, [1, 3]], [1, 0, [1, 4]], [4, 4, [5]]);
        const firstCell = getFieldCell(BLANK_FIELD, { x: 0, y: 0 });
        const secondCell = getFieldCell(BLANK_FIELD, { x: 1, y: 0 });
        const thirdCell = getFieldCell(BLANK_FIELD, { x: 0, y: 1 });
        const distantCell = getFieldCell(BLANK_FIELD, { x: 4, y: 4 });
        const firstColumnCell = getIndexedCell(context.getColumnCells(0), 0);

        expect(isSameCell(firstCell, firstColumnCell)).toBe(true);
        expect(canSee(firstCell, secondCell)).toBe(true);
        expect(canSee(firstCell, distantCell)).toBe(false);
        expect(canSee(firstCell, firstCell)).toBe(false);
        expect(hasSameCandidates([1, 2], [2, 1])).toBe(true);
        expect(getBivalueCells(context)).toEqual([firstCell, secondCell, thirdCell]);
    });

    it('recognizes naked and hidden forced placements', () => {
        expect.assertions(4);

        const nakedContext = createCandidateContextFromMap([0, 0, [7]]);
        const hiddenContext = createCandidateContextFromMap([0, 0, [7, 8]], [0, 1, [8, 9]], [1, 0, [8, 9]]);
        const cell = getFieldCell(BLANK_FIELD, { x: 0, y: 0 });

        expect(isForcedPlacement(nakedContext, cell, 7)).toBe(true);
        expect(isForcedPlacement(nakedContext, cell, 8)).toBe(false);
        expect(isForcedPlacement(hiddenContext, cell, 7)).toBe(true);
        expect(isForcedPlacement(hiddenContext, cell, 8)).toBe(false);
    });

    it('narrows the search by the requested intent', () => {
        expect.assertions(5);

        const context = createCandidateContextFromMap([0, 0, [1, 2, 3]]);
        const cell = getFieldCell(BLANK_FIELD, { x: 0, y: 0 });
        const directTarget = { cell, value: 2, intent: 'direct' } as const;
        const enablingTarget = { cell, value: 2, intent: 'enabling' } as const;

        expect(getSearchEliminationValues(context, directTarget)).toEqual([1, 3]);
        expect(getSearchEliminationValues(context, enablingTarget)).toEqual([2]);
        expect(getSearchEliminationValues(context)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        expect(getSearchScope(context, directTarget)).toEqual({ eliminationValues: [1, 3], directTarget });
        expect(getSearchScope(context, enablingTarget)).toEqual({ eliminationValues: [2] });
    });

    it('finds common peer eliminations', () => {
        expect.assertions(1);

        const context = createCandidateContextFromMap([0, 0, [1, 2]], [1, 1, [1, 3]], [0, 1, [1, 4]]);
        const firstCell = getFieldCell(BLANK_FIELD, { x: 0, y: 0 });
        const eliminationCell = getFieldCell(BLANK_FIELD, { x: 1, y: 0 });
        const secondCell = getFieldCell(BLANK_FIELD, { x: 1, y: 1 });

        expect(getCommonPeerEliminations(context, [firstCell, secondCell], 1, [firstCell, secondCell])).toEqual([
            { cell: eliminationCell, value: 1 }
        ]);
    });
});
