import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getPairs } from '../../@generic/util/get-pairs.util.ts';
import { hasSameCandidates } from '../../@generic/util/has-same-candidates.util.ts';
import { isSameCell } from '../../@generic/util/is-same-cell.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

const uniqueRectangleGroupCount = 2;
const uniqueRectangleFloorCandidateCount = 2;

export class UniqueRectangleTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.UniqueRectangle;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];
        const units = context.getUnits();
        const rows = units.filter(unit => unit.type === 'row').map(unit => unit.cells);
        const columnIndexes = units.filter(unit => unit.type === 'column').map(unit => unit.index);

        const columnPairs = getPairs(columnIndexes);

        for (const [firstRow, secondRow] of getPairs(rows)) {
            for (const [firstColumnIndex, secondColumnIndex] of columnPairs) {
                const corners = [
                    getIndexedCell(firstRow, firstColumnIndex),
                    getIndexedCell(firstRow, secondColumnIndex),
                    getIndexedCell(secondRow, firstColumnIndex),
                    getIndexedCell(secondRow, secondColumnIndex)
                ];

                results.push(...this.findRectangleResults(context, corners));
            }
        }

        return results;
    }

    private findRectangleResults(context: CandidateContext, corners: CellInterface[]): TechniqueResultInterface[] {
        if (!this.isDeadlyPatternShape(context, corners)) {
            return [];
        }

        const results: TechniqueResultInterface[] = [];

        for (const roofCell of corners) {
            const floorCells = corners.filter(corner => !isSameCell(corner, roofCell));
            const floorValues = this.getFloorValues(context, floorCells);

            if (isDefined(floorValues) && this.hasExtraCandidates(context, roofCell, floorValues)) {
                const eliminations = floorValues.map(value => ({ cell: roofCell, value }));

                results.push(...createEliminationResults(this.technique, eliminations, floorCells));
            }
        }

        return results;
    }

    private isDeadlyPatternShape(context: CandidateContext, corners: CellInterface[]): boolean {
        const groupIndexes = new Set(corners.map(corner => corner.group));

        return groupIndexes.size === uniqueRectangleGroupCount && corners.every(corner => context.isBlankCell(corner));
    }

    private getFloorValues(context: CandidateContext, floorCells: CellInterface[]): number[] | null {
        const [firstFloorCell] = floorCells;

        if (!isDefined(firstFloorCell)) {
            return null;
        }

        const floorValues = context.getCandidates(firstFloorCell);
        const hasIdenticalPair =
            floorValues.length === uniqueRectangleFloorCandidateCount &&
            floorCells.every(floorCell => hasSameCandidates(context.getCandidates(floorCell), floorValues));

        return hasIdenticalPair ? [...floorValues] : null;
    }

    private hasExtraCandidates(context: CandidateContext, roofCell: CellInterface, floorValues: number[]): boolean {
        const roofCandidates = context.getCandidates(roofCell);

        return roofCandidates.length > floorValues.length && floorValues.every(value => roofCandidates.includes(value));
    }
}
