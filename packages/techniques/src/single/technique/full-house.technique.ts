import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { createPlacementResult } from '../../@generic/util/create-placement-result.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export class FullHouseTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.FullHouse;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];

        for (const unit of context.getUnits()) {
            const targetCell = this.getOnlyBlankCell(context, unit.cells);

            if (isDefined(targetCell)) {
                const candidates = context.getCandidates(targetCell);
                const [value] = candidates;

                if (candidates.length === 1 && isDefined(value)) {
                    results.push({ ...createPlacementResult(this.technique, targetCell, value), reasonCells: [...unit.cells] });
                }
            }
        }

        return results;
    }

    private getOnlyBlankCell(context: CandidateContext, unitCells: readonly CellInterface[]): CellInterface | null {
        let onlyBlankCell: CellInterface | null = null;

        for (const cell of unitCells) {
            if (context.isBlankCell(cell)) {
                if (isDefined(onlyBlankCell)) {
                    return null;
                }

                onlyBlankCell = cell;
            }
        }

        return onlyBlankCell;
    }
}
