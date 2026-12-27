import { SolutionTechniqueEnum } from "../../@generic/enum/solution-technique.enum.ts";
import { SimpleColoringTechnique } from "../../chain/technique/simple-coloring.technique.ts";
import { XChainTechnique } from "../../chain/technique/x-chain.technique.ts";
import { XYChainTechnique } from "../../chain/technique/xy-chain.technique.ts";
import { BasicFishTechnique } from "../../fish/technique/basic-fish.technique.ts";
import { FinnedFishTechnique } from "../../fish/technique/finned-fish.technique.ts";
import { BoxLineReductionTechnique } from "../../intersection/technique/box-line-reduction.technique.ts";
import { PointingTechnique } from "../../intersection/technique/pointing.technique.ts";
import { FullHouseTechnique } from "../../single/technique/full-house.technique.ts";
import { HiddenSingleTechnique } from "../../single/technique/hidden-single.technique.ts";
import { NakedSingleTechnique } from "../../single/technique/naked-single.technique.ts";
import { HiddenSubsetTechnique } from "../../subset/technique/hidden-subset.technique.ts";
import { NakedSubsetTechnique } from "../../subset/technique/naked-subset.technique.ts";
import { WWingTechnique } from "../../wing/technique/w-wing.technique.ts";
import { XYWingTechnique } from "../../wing/technique/xy-wing.technique.ts";
import { XYZWingTechnique } from "../../wing/technique/xyz-wing.technique.ts";

import type { TechniqueStrategyInterface } from "../../@generic/interface/technique-strategy.interface.ts";

export const createInteractiveStrategies = (): TechniqueStrategyInterface[] => [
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
  new FinnedFishTechnique({
    technique: SolutionTechniqueEnum.FinnedXWing,
    size: 2,
    sashimi: false,
  }),
  new FinnedFishTechnique({
    technique: SolutionTechniqueEnum.FinnedSwordfish,
    size: 3,
    sashimi: false,
  }),
  new FinnedFishTechnique({
    technique: SolutionTechniqueEnum.SashimiXWing,
    size: 2,
    sashimi: true,
  }),
  new FinnedFishTechnique({
    technique: SolutionTechniqueEnum.SashimiSwordfish,
    size: 3,
    sashimi: true,
  }),
  new XYWingTechnique(),
  new XYZWingTechnique(),
  new WWingTechnique(),
  new XChainTechnique(),
  new XYChainTechnique(),
  new SimpleColoringTechnique(),
];
