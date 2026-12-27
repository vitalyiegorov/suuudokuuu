import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { getBivalueCells } from '../../@generic/util/get-bivalue-cells.util.ts';
import { getPairs } from '../../@generic/util/get-pairs.util.ts';
import { isBivalueCell } from '../../@generic/util/is-bivalue-cell.util.ts';

import type { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export class XYWingTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.XYWing;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];

        for (const pivot of getBivalueCells(context)) {
            const pincers = context.getPeers(pivot).filter(cell => isBivalueCell(context, cell));

            for (const pair of getPairs(pincers)) {
                const eliminationValue = this.getEliminationValue(context, pivot, pair);

                if (isDefined(eliminationValue)) {
                    const reasonCells = [pivot, pair[0], pair[1]];
                    const eliminations = context.getCommonPeerEliminations(pair, eliminationValue, reasonCells);

                    results.push(...createEliminationResults(this.technique, eliminations, reasonCells));
                }
            }
        }

        return results;
    }

    private getEliminationValue(
        context: CandidateContext,
        pivot: CellInterface,
        [firstPincer, secondPincer]: readonly [CellInterface, CellInterface]
    ): number | null {
        const pivotCandidates = context.getCandidates(pivot);
        const firstCandidates = context.getCandidates(firstPincer);
        const secondCandidates = context.getCandidates(secondPincer);
        const sharedByPincers = firstCandidates.filter(candidate => secondCandidates.includes(candidate));
        const eliminationValue = sharedByPincers.find(candidate => !pivotCandidates.includes(candidate));
        const firstPivotValues = firstCandidates.filter(candidate => pivotCandidates.includes(candidate));
        const secondPivotValues = secondCandidates.filter(candidate => pivotCandidates.includes(candidate));

        if (
            firstPivotValues.length === 1 &&
            secondPivotValues.length === 1 &&
            firstPivotValues[0] !== secondPivotValues[0] &&
            isDefined(eliminationValue)
        ) {
            return eliminationValue;
        }

        return null;
    }
}
