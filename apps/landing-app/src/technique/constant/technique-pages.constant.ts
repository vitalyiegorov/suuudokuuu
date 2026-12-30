import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { aicPageMetadata } from "../metadata/aic-page.metadata.ts";
import { alsXzPageMetadata } from "../metadata/als-xz-page.metadata.ts";
import { boxLineReductionPageMetadata } from "../metadata/box-line-reduction-page.metadata.ts";
import { bugPageMetadata } from "../metadata/bug-page.metadata.ts";
import { cellForcingChainPageMetadata } from "../metadata/cell-forcing-chain-page.metadata.ts";
import { emptyRectanglePageMetadata } from "../metadata/empty-rectangle-page.metadata.ts";
import { finnedSwordfishPageMetadata } from "../metadata/finned-swordfish-page.metadata.ts";
import { finnedXWingPageMetadata } from "../metadata/finned-x-wing-page.metadata.ts";
import { fullHousePageMetadata } from "../metadata/full-house-page.metadata.ts";
import { hiddenPairPageMetadata } from "../metadata/hidden-pair-page.metadata.ts";
import { hiddenQuadPageMetadata } from "../metadata/hidden-quad-page.metadata.ts";
import { hiddenSinglePageMetadata } from "../metadata/hidden-single-page.metadata.ts";
import { hiddenTriplePageMetadata } from "../metadata/hidden-triple-page.metadata.ts";
import { jellyfishPageMetadata } from "../metadata/jellyfish-page.metadata.ts";
import { nakedPairPageMetadata } from "../metadata/naked-pair-page.metadata.ts";
import { nakedQuadPageMetadata } from "../metadata/naked-quad-page.metadata.ts";
import { nakedSinglePageMetadata } from "../metadata/naked-single-page.metadata.ts";
import { nakedTriplePageMetadata } from "../metadata/naked-triple-page.metadata.ts";
import { nishioForcingChainPageMetadata } from "../metadata/nishio-forcing-chain-page.metadata.ts";
import { pointingPairPageMetadata } from "../metadata/pointing-pair-page.metadata.ts";
import { pointingTriplePageMetadata } from "../metadata/pointing-triple-page.metadata.ts";
import { regionForcingChainPageMetadata } from "../metadata/region-forcing-chain-page.metadata.ts";
import { sashimiSwordfishPageMetadata } from "../metadata/sashimi-swordfish-page.metadata.ts";
import { sashimiXWingPageMetadata } from "../metadata/sashimi-x-wing-page.metadata.ts";
import { simpleColoringPageMetadata } from "../metadata/simple-coloring-page.metadata.ts";
import { sueDeCoqPageMetadata } from "../metadata/sue-de-coq-page.metadata.ts";
import { swordfishPageMetadata } from "../metadata/swordfish-page.metadata.ts";
import { techniquesPageMetadata } from "../metadata/techniques-page.metadata.ts";
import { uniqueRectanglePageMetadata } from "../metadata/unique-rectangle-page.metadata.ts";
import { wWingPageMetadata } from "../metadata/w-wing-page.metadata.ts";
import { xChainPageMetadata } from "../metadata/x-chain-page.metadata.ts";
import { xWingPageMetadata } from "../metadata/x-wing-page.metadata.ts";
import { xyChainPageMetadata } from "../metadata/xy-chain-page.metadata.ts";
import { xyWingPageMetadata } from "../metadata/xy-wing-page.metadata.ts";
import { xyzWingPageMetadata } from "../metadata/xyz-wing-page.metadata.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";

export const TECHNIQUE_PAGES: Record<SolutionTechniqueEnum, PageMetadataInterface> = {
  [SolutionTechniqueEnum.Guess]: techniquesPageMetadata,
  [SolutionTechniqueEnum.FullHouse]: fullHousePageMetadata,
  [SolutionTechniqueEnum.NakedSingle]: nakedSinglePageMetadata,
  [SolutionTechniqueEnum.HiddenSingle]: hiddenSinglePageMetadata,
  [SolutionTechniqueEnum.PointingPair]: pointingPairPageMetadata,
  [SolutionTechniqueEnum.PointingTriple]: pointingTriplePageMetadata,
  [SolutionTechniqueEnum.BoxLineReduction]: boxLineReductionPageMetadata,
  [SolutionTechniqueEnum.NakedPair]: nakedPairPageMetadata,
  [SolutionTechniqueEnum.NakedTriple]: nakedTriplePageMetadata,
  [SolutionTechniqueEnum.NakedQuad]: nakedQuadPageMetadata,
  [SolutionTechniqueEnum.HiddenPair]: hiddenPairPageMetadata,
  [SolutionTechniqueEnum.HiddenTriple]: hiddenTriplePageMetadata,
  [SolutionTechniqueEnum.HiddenQuad]: hiddenQuadPageMetadata,
  [SolutionTechniqueEnum.XWing]: xWingPageMetadata,
  [SolutionTechniqueEnum.Swordfish]: swordfishPageMetadata,
  [SolutionTechniqueEnum.Jellyfish]: jellyfishPageMetadata,
  [SolutionTechniqueEnum.FinnedXWing]: finnedXWingPageMetadata,
  [SolutionTechniqueEnum.FinnedSwordfish]: finnedSwordfishPageMetadata,
  [SolutionTechniqueEnum.SashimiXWing]: sashimiXWingPageMetadata,
  [SolutionTechniqueEnum.SashimiSwordfish]: sashimiSwordfishPageMetadata,
  [SolutionTechniqueEnum.XYWing]: xyWingPageMetadata,
  [SolutionTechniqueEnum.XYZWing]: xyzWingPageMetadata,
  [SolutionTechniqueEnum.WWing]: wWingPageMetadata,
  [SolutionTechniqueEnum.XChain]: xChainPageMetadata,
  [SolutionTechniqueEnum.XYChain]: xyChainPageMetadata,
  [SolutionTechniqueEnum.SimpleColoring]: simpleColoringPageMetadata,
  [SolutionTechniqueEnum.AIC]: aicPageMetadata,
  [SolutionTechniqueEnum.UniqueRectangle]: uniqueRectanglePageMetadata,
  [SolutionTechniqueEnum.BivalueUniversalGrave]: bugPageMetadata,
  [SolutionTechniqueEnum.NishioForcingChain]: nishioForcingChainPageMetadata,
  [SolutionTechniqueEnum.CellForcingChain]: cellForcingChainPageMetadata,
  [SolutionTechniqueEnum.RegionForcingChain]: regionForcingChainPageMetadata,
  [SolutionTechniqueEnum.EmptyRectangle]: emptyRectanglePageMetadata,
  [SolutionTechniqueEnum.ALSXZ]: alsXzPageMetadata,
  [SolutionTechniqueEnum.SueDeCoq]: sueDeCoqPageMetadata,
};
