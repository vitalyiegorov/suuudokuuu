import type { TechniqueSearchTargetInterface } from './technique-search-target.interface';

export interface TechniqueSearchScopeInterface {
    readonly eliminationValues: readonly number[];
    readonly directTarget?: TechniqueSearchTargetInterface;
}
