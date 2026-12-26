import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util';
import { getContextUnitValueIndex } from '../../@generic/util/get-context-unit-value-index.util';
import { getUniqueValues } from '../../@generic/util/get-unique-values.util';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { UnitValueIndex } from '../../@generic/class/unit-value-index.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface';
import type { LineType } from '../../@generic/type/line.type';
import type { CellInterface } from '@suuudokuuu/generator';

interface EmptyRectangleInterface {
    readonly value: number;
    readonly row: number;
    readonly column: number;
    readonly boxCells: readonly CellInterface[];
}

export class EmptyRectangleTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.EmptyRectangle;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const index = getContextUnitValueIndex(context);
        const results: TechniqueResultInterface[] = [];

        for (const boxPosition of index.geometry.unitPositionsByType.group) {
            for (const value of context.getValues()) {
                for (const rectangle of this.findBoxRectangles(index.getUnitValueEntry(boxPosition, value).cells, value)) {
                    results.push(
                        ...this.findLinkResults(context, index, rectangle, 'column'),
                        ...this.findLinkResults(context, index, rectangle, 'row')
                    );
                }
            }
        }

        return results;
    }

    private findBoxRectangles(boxCells: readonly CellInterface[], value: number): EmptyRectangleInterface[] {
        const rectangles: EmptyRectangleInterface[] = [];

        for (const row of getUniqueValues(boxCells.map(cell => cell.y))) {
            for (const column of getUniqueValues(boxCells.map(cell => cell.x))) {
                const hasRowArm = boxCells.some(cell => cell.y === row && cell.x !== column);
                const hasColumnArm = boxCells.some(cell => cell.x === column && cell.y !== row);

                if (hasRowArm && hasColumnArm && boxCells.every(cell => cell.y === row || cell.x === column)) {
                    rectangles.push({ value, row, column, boxCells });
                }
            }
        }

        return rectangles;
    }

    private findLinkResults(
        context: CandidateContext,
        index: UnitValueIndex,
        rectangle: EmptyRectangleInterface,
        lineType: LineType
    ): TechniqueResultInterface[] {
        const [boxCell] = rectangle.boxCells;
        const isColumnLink = lineType === 'column';
        const crossedLine = isColumnLink ? rectangle.row : rectangle.column;
        const results: TechniqueResultInterface[] = [];

        for (const linePosition of index.geometry.unitPositionsByType[lineType]) {
            const linkCells = index.getUnitValueEntry(linePosition, rectangle.value).cells;
            const nearCell = linkCells.find(cell => (isColumnLink ? cell.y : cell.x) === crossedLine);
            const farCell = linkCells.find(cell => cell !== nearCell);

            if (
                linkCells.length === 2 &&
                isDefined(boxCell) &&
                isDefined(nearCell) &&
                isDefined(farCell) &&
                nearCell.group !== boxCell.group
            ) {
                const target = isColumnLink
                    ? context.getRowCells(farCell.y)[rectangle.column]
                    : context.getRowCells(rectangle.row)[farCell.x];
                const eliminations =
                    isDefined(target) && target.group !== boxCell.group && context.getCandidates(target).includes(rectangle.value)
                        ? [{ cell: target, value: rectangle.value }]
                        : [];

                results.push(...createEliminationResults(this.technique, eliminations, [...rectangle.boxCells, nearCell, farCell]));
            }
        }

        return results;
    }
}
