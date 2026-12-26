import { AlsXzTechnique } from '../../almost-locked-set/technique/als-xz.technique.ts';
import { SueDeCoqTechnique } from '../../almost-locked-set/technique/sue-de-coq.technique.ts';
import { AICTechnique } from '../../chain/technique/aic.technique.ts';
import { EmptyRectangleTechnique } from '../../fish/technique/empty-rectangle.technique.ts';
import { CellForcingChainTechnique } from '../../forcing-chain/technique/cell-forcing-chain.technique.ts';
import { NishioForcingChainTechnique } from '../../forcing-chain/technique/nishio-forcing-chain.technique.ts';
import { RegionForcingChainTechnique } from '../../forcing-chain/technique/region-forcing-chain.technique.ts';
import { BivalueUniversalGraveTechnique } from '../../uniqueness/technique/bivalue-universal-grave.technique.ts';
import { UniqueRectangleTechnique } from '../../uniqueness/technique/unique-rectangle.technique.ts';

import { createInteractiveStrategies } from './create-interactive-strategies.util.ts';

import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';

export const createTechniqueStrategies = (): TechniqueStrategyInterface[] => [
    ...createInteractiveStrategies(),
    new AICTechnique(),
    new UniqueRectangleTechnique(),
    new BivalueUniversalGraveTechnique(),
    new NishioForcingChainTechnique(),
    new CellForcingChainTechnique(),
    new RegionForcingChainTechnique(),
    new EmptyRectangleTechnique(),
    new AlsXzTechnique(),
    new SueDeCoqTechnique()
];
