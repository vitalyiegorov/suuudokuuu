import { msg, plural } from '@lingui/core/macro';
import { HintRegionKindEnum } from '@suuudokuuu/field-core';

import { isDefined } from '@rnw-community/shared';

import { gameFindSubset } from './game-find-subset.util.ts';

import type { MessageDescriptor } from '@lingui/core';
import type { StepScriptStepType } from '@suuudokuuu/field-core';

type RegionNudgeType = (regionNumber: number, subsetSize: number) => MessageDescriptor;

const nakedNudges: Partial<Record<HintRegionKindEnum, RegionNudgeType>> = {
    [HintRegionKindEnum.ROW]: (regionNumber, subsetSize) =>
        msg`Look at row ${regionNumber}: ${plural(subsetSize, { other: '# cells there can hold only the same # digits.' })}`,
    [HintRegionKindEnum.COLUMN]: (regionNumber, subsetSize) =>
        msg`Look at column ${regionNumber}: ${plural(subsetSize, { other: '# cells there can hold only the same # digits.' })}`,
    [HintRegionKindEnum.BOX]: (regionNumber, subsetSize) =>
        msg`Look at box ${regionNumber}: ${plural(subsetSize, { other: '# cells there can hold only the same # digits.' })}`
};

const hiddenNudges: Partial<Record<HintRegionKindEnum, RegionNudgeType>> = {
    [HintRegionKindEnum.ROW]: (regionNumber, subsetSize) =>
        msg`Look at row ${regionNumber}: ${plural(subsetSize, { other: '# digits there fit in only # cells.' })}`,
    [HintRegionKindEnum.COLUMN]: (regionNumber, subsetSize) =>
        msg`Look at column ${regionNumber}: ${plural(subsetSize, { other: '# digits there fit in only # cells.' })}`,
    [HintRegionKindEnum.BOX]: (regionNumber, subsetSize) =>
        msg`Look at box ${regionNumber}: ${plural(subsetSize, { other: '# digits there fit in only # cells.' })}`
};

export const gameGetSubsetNudge = (steps: readonly StepScriptStepType[]): MessageDescriptor | null => {
    const subset = gameFindSubset(steps, 0);
    if (!isDefined(subset)) {
        return null;
    }

    const { isHidden, region, narration } = subset;

    return (isHidden ? hiddenNudges : nakedNudges)[region.kind]?.(region.number, narration.cells.length) ?? null;
};
