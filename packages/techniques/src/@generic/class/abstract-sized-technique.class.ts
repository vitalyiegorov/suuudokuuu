import type { SizedTechniqueDescriptorInterface } from '../interface/sized-technique-descriptor.interface';
import type { TechniqueResultInterface } from '../interface/technique-result.interface';
import type { TechniqueSearchTargetInterface } from '../interface/technique-search-target.interface';
import type { TechniqueStrategyInterface } from '../interface/technique-strategy.interface';
import type { CandidateContext } from './candidate-context.class';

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
