import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util';
import { getCombinations } from '../../@generic/util/get-combinations.util';
import { getCommonPeerEliminations } from '../../@generic/util/get-common-peer-eliminations.util';
import { getUniqueValues } from '../../@generic/util/get-unique-values.util';
import { isBivalueCell } from '../../@generic/util/is-bivalue-cell.util';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface';

export class XYZWingTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.XYZWing;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const results: TechniqueResultInterface[] = [];

        for (const pivot of context.getBlankCells().filter(cell => context.getCandidates(cell).length === 3)) {
            const pivotCandidates = context.getCandidates(pivot);
            const pincers = context
                .getPeers(pivot)
                .filter(cell => isBivalueCell(context, cell))
                .filter(cell => context.getCandidates(cell).every(candidate => pivotCandidates.includes(candidate)));

            for (const [firstPincer, secondPincer] of getCombinations(pincers, 2)) {
                const pincerCandidates = getUniqueValues([...context.getCandidates(firstPincer), ...context.getCandidates(secondPincer)]);
                const sharedCandidates = context
                    .getCandidates(firstPincer)
                    .filter(candidate => context.getCandidates(secondPincer).includes(candidate));
                const [eliminationValue] = sharedCandidates;

                if (pincerCandidates.length === 3 && sharedCandidates.length === 1 && isDefined(eliminationValue)) {
                    const reasonCells = [pivot, firstPincer, secondPincer];
                    const eliminations = getCommonPeerEliminations(context, reasonCells, eliminationValue, reasonCells);

                    results.push(...createEliminationResults(this.technique, eliminations, reasonCells));
                }
            }
        }

        return results;
    }
}
