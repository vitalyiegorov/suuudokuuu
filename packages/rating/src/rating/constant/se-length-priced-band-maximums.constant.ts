import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { SE_BAND_MAXIMUM } from './se-band-maximum.constant.ts';

export const seLengthPricedBandMaximums = new Map<SolutionTechniqueEnum, number>([
    [SolutionTechniqueEnum.XChain, SE_BAND_MAXIMUM.chain],
    [SolutionTechniqueEnum.XYChain, SE_BAND_MAXIMUM.chain],
    [SolutionTechniqueEnum.NishioForcingChain, SE_BAND_MAXIMUM.forcingChain],
    [SolutionTechniqueEnum.CellForcingChain, SE_BAND_MAXIMUM.forcingChain],
    [SolutionTechniqueEnum.RegionForcingChain, SE_BAND_MAXIMUM.forcingChain]
]);
