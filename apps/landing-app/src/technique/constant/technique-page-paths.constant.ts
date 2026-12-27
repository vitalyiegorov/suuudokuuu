import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { aicPageMetadata } from '../metadata/aic-page.metadata.ts';
import { boxLineReductionPageMetadata } from '../metadata/box-line-reduction-page.metadata.ts';
import { bugPageMetadata } from '../metadata/bug-page.metadata.ts';
import { cellForcingChainPageMetadata } from '../metadata/cell-forcing-chain-page.metadata.ts';
import { finnedSwordfishPageMetadata } from '../metadata/finned-swordfish-page.metadata.ts';
import { finnedXWingPageMetadata } from '../metadata/finned-x-wing-page.metadata.ts';
import { fullHousePageMetadata } from '../metadata/full-house-page.metadata.ts';
import { hiddenPairPageMetadata } from '../metadata/hidden-pair-page.metadata.ts';
import { hiddenQuadPageMetadata } from '../metadata/hidden-quad-page.metadata.ts';
import { hiddenSinglePageMetadata } from '../metadata/hidden-single-page.metadata.ts';
import { hiddenTriplePageMetadata } from '../metadata/hidden-triple-page.metadata.ts';
import { jellyfishPageMetadata } from '../metadata/jellyfish-page.metadata.ts';
import { nakedPairPageMetadata } from '../metadata/naked-pair-page.metadata.ts';
import { nakedQuadPageMetadata } from '../metadata/naked-quad-page.metadata.ts';
import { nakedSinglePageMetadata } from '../metadata/naked-single-page.metadata.ts';
import { nakedTriplePageMetadata } from '../metadata/naked-triple-page.metadata.ts';
import { nishioForcingChainPageMetadata } from '../metadata/nishio-forcing-chain-page.metadata.ts';
import { pointingPairPageMetadata } from '../metadata/pointing-pair-page.metadata.ts';
import { pointingTriplePageMetadata } from '../metadata/pointing-triple-page.metadata.ts';
import { regionForcingChainPageMetadata } from '../metadata/region-forcing-chain-page.metadata.ts';
import { sashimiSwordfishPageMetadata } from '../metadata/sashimi-swordfish-page.metadata.ts';
import { sashimiXWingPageMetadata } from '../metadata/sashimi-x-wing-page.metadata.ts';
import { simpleColoringPageMetadata } from '../metadata/simple-coloring-page.metadata.ts';
import { swordfishPageMetadata } from '../metadata/swordfish-page.metadata.ts';
import { techniquesPageMetadata } from '../metadata/techniques-page.metadata.ts';
import { uniqueRectanglePageMetadata } from '../metadata/unique-rectangle-page.metadata.ts';
import { wWingPageMetadata } from '../metadata/w-wing-page.metadata.ts';
import { xChainPageMetadata } from '../metadata/x-chain-page.metadata.ts';
import { xWingPageMetadata } from '../metadata/x-wing-page.metadata.ts';
import { xyChainPageMetadata } from '../metadata/xy-chain-page.metadata.ts';
import { xyWingPageMetadata } from '../metadata/xy-wing-page.metadata.ts';
import { xyzWingPageMetadata } from '../metadata/xyz-wing-page.metadata.ts';

export const TECHNIQUE_PAGE_PATHS: Record<SolutionTechniqueEnum, string> = {
    [SolutionTechniqueEnum.Guess]: techniquesPageMetadata.path,
    [SolutionTechniqueEnum.FullHouse]: fullHousePageMetadata.path,
    [SolutionTechniqueEnum.NakedSingle]: nakedSinglePageMetadata.path,
    [SolutionTechniqueEnum.HiddenSingle]: hiddenSinglePageMetadata.path,
    [SolutionTechniqueEnum.PointingPair]: pointingPairPageMetadata.path,
    [SolutionTechniqueEnum.PointingTriple]: pointingTriplePageMetadata.path,
    [SolutionTechniqueEnum.BoxLineReduction]: boxLineReductionPageMetadata.path,
    [SolutionTechniqueEnum.NakedPair]: nakedPairPageMetadata.path,
    [SolutionTechniqueEnum.NakedTriple]: nakedTriplePageMetadata.path,
    [SolutionTechniqueEnum.NakedQuad]: nakedQuadPageMetadata.path,
    [SolutionTechniqueEnum.HiddenPair]: hiddenPairPageMetadata.path,
    [SolutionTechniqueEnum.HiddenTriple]: hiddenTriplePageMetadata.path,
    [SolutionTechniqueEnum.HiddenQuad]: hiddenQuadPageMetadata.path,
    [SolutionTechniqueEnum.XWing]: xWingPageMetadata.path,
    [SolutionTechniqueEnum.Swordfish]: swordfishPageMetadata.path,
    [SolutionTechniqueEnum.Jellyfish]: jellyfishPageMetadata.path,
    [SolutionTechniqueEnum.FinnedXWing]: finnedXWingPageMetadata.path,
    [SolutionTechniqueEnum.FinnedSwordfish]: finnedSwordfishPageMetadata.path,
    [SolutionTechniqueEnum.SashimiXWing]: sashimiXWingPageMetadata.path,
    [SolutionTechniqueEnum.SashimiSwordfish]: sashimiSwordfishPageMetadata.path,
    [SolutionTechniqueEnum.XYWing]: xyWingPageMetadata.path,
    [SolutionTechniqueEnum.XYZWing]: xyzWingPageMetadata.path,
    [SolutionTechniqueEnum.WWing]: wWingPageMetadata.path,
    [SolutionTechniqueEnum.XChain]: xChainPageMetadata.path,
    [SolutionTechniqueEnum.XYChain]: xyChainPageMetadata.path,
    [SolutionTechniqueEnum.SimpleColoring]: simpleColoringPageMetadata.path,
    [SolutionTechniqueEnum.AIC]: aicPageMetadata.path,
    [SolutionTechniqueEnum.UniqueRectangle]: uniqueRectanglePageMetadata.path,
    [SolutionTechniqueEnum.BivalueUniversalGrave]: bugPageMetadata.path,
    [SolutionTechniqueEnum.NishioForcingChain]: nishioForcingChainPageMetadata.path,
    [SolutionTechniqueEnum.CellForcingChain]: cellForcingChainPageMetadata.path,
    [SolutionTechniqueEnum.RegionForcingChain]: regionForcingChainPageMetadata.path,
    [SolutionTechniqueEnum.EmptyRectangle]: techniquesPageMetadata.path,
    [SolutionTechniqueEnum.ALSXZ]: techniquesPageMetadata.path,
    [SolutionTechniqueEnum.SueDeCoq]: techniquesPageMetadata.path
};
