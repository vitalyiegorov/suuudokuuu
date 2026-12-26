import type { TechniqueSearchTargetInterface } from './technique-search-target.interface.ts';

export interface TechniqueSearchScopeInterface {
    readonly eliminationValues: readonly number[];
    readonly directTarget?: TechniqueSearchTargetInterface;
}
