import type { SizedTechniqueDescriptorInterface } from '../interface/sized-technique-descriptor.interface.ts';
import type { TechniqueResultInterface } from '../interface/technique-result.interface.ts';
import type { TechniqueSearchTargetInterface } from '../interface/technique-search-target.interface.ts';
import type { TechniqueStrategyInterface } from '../interface/technique-strategy.interface.ts';
import type { CandidateContext } from './candidate-context.class.ts';

export abstract class AbstractSizedTechnique<
    TDescriptor extends SizedTechniqueDescriptorInterface = SizedTechniqueDescriptorInterface
> implements TechniqueStrategyInterface {
    constructor(protected readonly descriptor: TDescriptor) {}

    get technique() {
        return this.descriptor.technique;
    }

    protected get size(): number {
        return this.descriptor.size;
    }

    abstract find(context: CandidateContext, target?: TechniqueSearchTargetInterface): TechniqueResultInterface[];
}
