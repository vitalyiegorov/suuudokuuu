import { AlsXzTechnique } from '../../almost-locked-set/technique/als-xz.technique';
import { SueDeCoqTechnique } from '../../almost-locked-set/technique/sue-de-coq.technique';
import { AICTechnique } from '../../chain/technique/aic.technique';
import { EmptyRectangleTechnique } from '../../fish/technique/empty-rectangle.technique';
import { CellForcingChainTechnique } from '../../forcing-chain/technique/cell-forcing-chain.technique';
import { NishioForcingChainTechnique } from '../../forcing-chain/technique/nishio-forcing-chain.technique';
import { RegionForcingChainTechnique } from '../../forcing-chain/technique/region-forcing-chain.technique';
import { BivalueUniversalGraveTechnique } from '../../uniqueness/technique/bivalue-universal-grave.technique';
import { UniqueRectangleTechnique } from '../../uniqueness/technique/unique-rectangle.technique';

import { createInteractiveStrategies } from './create-interactive-strategies.util';

import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface';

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
