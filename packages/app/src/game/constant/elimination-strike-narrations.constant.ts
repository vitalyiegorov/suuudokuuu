import { msg } from '@lingui/core/macro';

import { NarrationFamilyEnum } from '../enums/narration-family.enum';

import type { MessageDescriptor } from '@lingui/core';

type EliminationStrikeNarrationType = (valueList: string, eliminationList: string) => MessageDescriptor;

const getSeesAllStrikeNarration: EliminationStrikeNarrationType = (_valueList, eliminationList) =>
    msg`Each marked cell sees all the highlighted cells, so ${eliminationList}.`;

const getDeadlyPatternStrikeNarration: EliminationStrikeNarrationType = (_valueList, eliminationList) =>
    msg`To avoid the deadly pattern, ${eliminationList}.`;

export const eliminationStrikeNarrations: Record<NarrationFamilyEnum, EliminationStrikeNarrationType> = {
    [NarrationFamilyEnum.POINTING]: getSeesAllStrikeNarration,
    [NarrationFamilyEnum.BOX_LINE]: getSeesAllStrikeNarration,
    [NarrationFamilyEnum.HIDDEN_SUBSET]: getSeesAllStrikeNarration,
    [NarrationFamilyEnum.NAKED_SUBSET]: getSeesAllStrikeNarration,
    [NarrationFamilyEnum.LOCKED_SET]: getSeesAllStrikeNarration,
    [NarrationFamilyEnum.FISH]: (valueList, eliminationList) => msg`${valueList} must sit in the base lines, so ${eliminationList}.`,
    [NarrationFamilyEnum.WING]: (valueList, eliminationList) =>
        msg`A pincer cell is always ${valueList} and each marked cell sees both pincers, so ${eliminationList}.`,
    [NarrationFamilyEnum.CHAIN]: (_valueList, eliminationList) =>
        msg`One end of the chain is always true and each marked candidate clashes with both ends, so ${eliminationList}.`,
    [NarrationFamilyEnum.COLORING]: (_valueList, eliminationList) =>
        msg`The marked cells either see both colors or carry a color that contradicts itself, so ${eliminationList}.`,
    [NarrationFamilyEnum.UNIQUE_RECTANGLE]: getDeadlyPatternStrikeNarration,
    [NarrationFamilyEnum.BUG]: getDeadlyPatternStrikeNarration,
    [NarrationFamilyEnum.FORCING_CHAIN]: (_valueList, eliminationList) =>
        msg`Every possibility ends in a contradiction or the same result, so ${eliminationList}.`,
    [NarrationFamilyEnum.EMPTY_RECTANGLE]: (valueList, eliminationList) =>
        msg`Either way, ${valueList} lands in a cell the marked cells see, so ${eliminationList}.`,
    [NarrationFamilyEnum.ALMOST_LOCKED_SET]: (valueList, eliminationList) =>
        msg`One of the groups must hold ${valueList}, and each marked cell sees every ${valueList} in both groups, so ${eliminationList}.`,
    [NarrationFamilyEnum.SUE_DE_COQ]: (_valueList, eliminationList) =>
        msg`The highlighted cells share their digits between the line and the box without repeating one, so ${eliminationList}.`
};
