import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { aicPageMetadata } from '../../app/(en)/techniques/aic/metadata.ts';
import { boxLineReductionPageMetadata } from '../../app/(en)/techniques/box-line-reduction/metadata.ts';
import { bugPageMetadata } from '../../app/(en)/techniques/bug/metadata.ts';
import { cellForcingChainPageMetadata } from '../../app/(en)/techniques/cell-forcing-chain/metadata.ts';
import { finnedSwordfishPageMetadata } from '../../app/(en)/techniques/finned-swordfish/metadata.ts';
import { finnedXWingPageMetadata } from '../../app/(en)/techniques/finned-x-wing/metadata.ts';
import { fullHousePageMetadata } from '../../app/(en)/techniques/full-house/metadata.ts';
import { hiddenPairPageMetadata } from '../../app/(en)/techniques/hidden-pair/metadata.ts';
import { hiddenQuadPageMetadata } from '../../app/(en)/techniques/hidden-quad/metadata.ts';
import { hiddenSinglePageMetadata } from '../../app/(en)/techniques/hidden-single/metadata.ts';
import { hiddenTriplePageMetadata } from '../../app/(en)/techniques/hidden-triple/metadata.ts';
import { jellyfishPageMetadata } from '../../app/(en)/techniques/jellyfish/metadata.ts';
import { techniquesPageMetadata } from '../../app/(en)/techniques/metadata.ts';
import { nakedPairPageMetadata } from '../../app/(en)/techniques/naked-pair/metadata.ts';
import { nakedQuadPageMetadata } from '../../app/(en)/techniques/naked-quad/metadata.ts';
import { nakedSinglePageMetadata } from '../../app/(en)/techniques/naked-single/metadata.ts';
import { nakedTriplePageMetadata } from '../../app/(en)/techniques/naked-triple/metadata.ts';
import { nishioForcingChainPageMetadata } from '../../app/(en)/techniques/nishio-forcing-chain/metadata.ts';
import { pointingPairPageMetadata } from '../../app/(en)/techniques/pointing-pair/metadata.ts';
import { pointingTriplePageMetadata } from '../../app/(en)/techniques/pointing-triple/metadata.ts';
import { regionForcingChainPageMetadata } from '../../app/(en)/techniques/region-forcing-chain/metadata.ts';
import { sashimiSwordfishPageMetadata } from '../../app/(en)/techniques/sashimi-swordfish/metadata.ts';
import { sashimiXWingPageMetadata } from '../../app/(en)/techniques/sashimi-x-wing/metadata.ts';
import { simpleColoringPageMetadata } from '../../app/(en)/techniques/simple-coloring/metadata.ts';
import { swordfishPageMetadata } from '../../app/(en)/techniques/swordfish/metadata.ts';
import { uniqueRectanglePageMetadata } from '../../app/(en)/techniques/unique-rectangle/metadata.ts';
import { wWingPageMetadata } from '../../app/(en)/techniques/w-wing/metadata.ts';
import { xChainPageMetadata } from '../../app/(en)/techniques/x-chain/metadata.ts';
import { xWingPageMetadata } from '../../app/(en)/techniques/x-wing/metadata.ts';
import { xyChainPageMetadata } from '../../app/(en)/techniques/xy-chain/metadata.ts';
import { xyWingPageMetadata } from '../../app/(en)/techniques/xy-wing/metadata.ts';
import { xyzWingPageMetadata } from '../../app/(en)/techniques/xyz-wing/metadata.ts';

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
