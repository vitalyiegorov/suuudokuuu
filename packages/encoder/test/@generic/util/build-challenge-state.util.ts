import { SharedPayloadKindEnum } from '../../../src/@generic/enum/shared-payload-kind.enum.ts';
import { givens } from '../constant/givens.constant.ts';

import type { EncodableGameStateInterface } from '../../../src/@generic/interface/encodable-game-state.interface.ts';

export const buildChallengeState = (overrides: Partial<EncodableGameStateInterface>): EncodableGameStateInterface => ({
    field: givens,
    timelineEvents: [],
    kind: SharedPayloadKindEnum.Challenge,
    maxMistakes: 3,
    isChallengeRun: true,
    score: 0,
    candidates: {},
    anchorSeconds: 0,
    pencilCount: 0,
    screenshotCount: 0,
    rating: 0,
    isRatingCeiling: false,
    difficulty: null,
    ...overrides
});
