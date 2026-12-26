import { isDefined } from '@rnw-community/shared';

import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { AlmostLockedSetScan } from '../class/almost-locked-set-scan.class';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface';

export class AlsXzTechnique implements TechniqueStrategyInterface {
    readonly technique = SolutionTechniqueEnum.ALSXZ;

    find(context: CandidateContext): TechniqueResultInterface[] {
        const scan = new AlmostLockedSetScan(context);
        const results: TechniqueResultInterface[] = [];

        scan.almostLockedSets.forEach((first, firstPosition) => {
            for (const restrictedGroup of first.valueGroups) {
                for (const setPosition of scan.getLinkedSetPositions(restrictedGroup)) {
                    if (setPosition > firstPosition) {
                        const second = scan.almostLockedSets[setPosition];

                        if (isDefined(second)) {
                            results.push(...scan.createResults(first, second, restrictedGroup.value));
                        }
                    }
                }
            }
        });

        return results;
    }
}
