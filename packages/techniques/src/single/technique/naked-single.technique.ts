import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { compareCells } from '../../@generic/util/compare-cells.util.ts';
import { createPlacementResult } from '../../@generic/util/create-placement-result.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export class NakedSingleTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.NakedSingle;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];

        for (const cell of context.getBlankCells()) {
            const candidates = context.getCandidates(cell);
            const [value] = candidates;

            if (candidates.length === 1 && isDefined(value)) {
                results.push(this.createResult(context, cell, value));
            }
        }

        return results;
    }

    private createResult(context: CandidateContext, cell: CellInterface, value: number): TechniqueResultInterface {
        return {
            ...createPlacementResult(this.technique, cell, value),
            get reasonCells() {
                const filledPeers = context.getPeers(cell).filter(peer => !context.isBlankCell(peer));

                filledPeers.sort(compareCells);

                return [cell, ...filledPeers];
            }
        };
    }
}
