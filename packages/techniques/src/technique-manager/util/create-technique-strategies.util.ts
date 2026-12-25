import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import { AlsXzTechnique } from '../../almost-locked-set/technique/als-xz.technique';
import { SueDeCoqTechnique } from '../../almost-locked-set/technique/sue-de-coq.technique';
import { AICTechnique } from '../../chain/technique/aic.technique';
import { SimpleColoringTechnique } from '../../chain/technique/simple-coloring.technique';
import { XChainTechnique } from '../../chain/technique/x-chain.technique';
import { XYChainTechnique } from '../../chain/technique/xy-chain.technique';
import { BasicFishTechnique } from '../../fish/technique/basic-fish.technique';
import { EmptyRectangleTechnique } from '../../fish/technique/empty-rectangle.technique';
import { FinnedFishTechnique } from '../../fish/technique/finned-fish.technique';
import { CellForcingChainTechnique } from '../../forcing-chain/technique/cell-forcing-chain.technique';
import { NishioForcingChainTechnique } from '../../forcing-chain/technique/nishio-forcing-chain.technique';
import { RegionForcingChainTechnique } from '../../forcing-chain/technique/region-forcing-chain.technique';
import { BoxLineReductionTechnique } from '../../intersection/technique/box-line-reduction.technique';
import { PointingTechnique } from '../../intersection/technique/pointing.technique';
import { FullHouseTechnique } from '../../single/technique/full-house.technique';
import { HiddenSingleTechnique } from '../../single/technique/hidden-single.technique';
import { NakedSingleTechnique } from '../../single/technique/naked-single.technique';
import { HiddenSubsetTechnique } from '../../subset/technique/hidden-subset.technique';
import { NakedSubsetTechnique } from '../../subset/technique/naked-subset.technique';
import { BivalueUniversalGraveTechnique } from '../../uniqueness/technique/bivalue-universal-grave.technique';
import { UniqueRectangleTechnique } from '../../uniqueness/technique/unique-rectangle.technique';
import { WWingTechnique } from '../../wing/technique/w-wing.technique';
import { XYWingTechnique } from '../../wing/technique/xy-wing.technique';
import { XYZWingTechnique } from '../../wing/technique/xyz-wing.technique';

import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface';

export const createTechniqueStrategies = (): TechniqueStrategyInterface[] => [
    new FullHouseTechnique(),
    new NakedSingleTechnique(),
    new HiddenSingleTechnique(),
    new PointingTechnique({ technique: SolutionTechniqueEnum.PointingPair, size: 2 }),
    new PointingTechnique({ technique: SolutionTechniqueEnum.PointingTriple, size: 3 }),
    new BoxLineReductionTechnique(),
    new NakedSubsetTechnique({ technique: SolutionTechniqueEnum.NakedPair, size: 2 }),
    new NakedSubsetTechnique({ technique: SolutionTechniqueEnum.NakedTriple, size: 3 }),
    new NakedSubsetTechnique({ technique: SolutionTechniqueEnum.NakedQuad, size: 4 }),
    new HiddenSubsetTechnique({ technique: SolutionTechniqueEnum.HiddenPair, size: 2 }),
    new HiddenSubsetTechnique({ technique: SolutionTechniqueEnum.HiddenTriple, size: 3 }),
    new HiddenSubsetTechnique({ technique: SolutionTechniqueEnum.HiddenQuad, size: 4 }),
    new BasicFishTechnique({ technique: SolutionTechniqueEnum.XWing, size: 2 }),
    new BasicFishTechnique({ technique: SolutionTechniqueEnum.Swordfish, size: 3 }),
    new BasicFishTechnique({ technique: SolutionTechniqueEnum.Jellyfish, size: 4 }),
    new FinnedFishTechnique({ technique: SolutionTechniqueEnum.FinnedXWing, size: 2, sashimi: false }),
    new FinnedFishTechnique({ technique: SolutionTechniqueEnum.FinnedSwordfish, size: 3, sashimi: false }),
    new FinnedFishTechnique({ technique: SolutionTechniqueEnum.SashimiXWing, size: 2, sashimi: true }),
    new FinnedFishTechnique({ technique: SolutionTechniqueEnum.SashimiSwordfish, size: 3, sashimi: true }),
    new XYWingTechnique(),
    new XYZWingTechnique(),
    new WWingTechnique(),
    new XChainTechnique(),
    new XYChainTechnique(),
    new SimpleColoringTechnique(),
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
