import { GameStateSerializer } from '../../game-state-serializer/classes/game-state-serializer';
import { SharedPayloadKindEnum } from '../enums/shared-payload-kind.enum';

import type { EncodableGameStateInterface } from '../../game-state-binary-codec/classes/game-state-binary-codec-v3';

const SHARED_PUZZLE_MAX_MISTAKES = 3;
const RATING_WIRE_SCALE = 10;

export const encodeSharedPuzzle = ({
    field,
    rating,
    isRatingCeiling,
    difficulty
}: Pick<EncodableGameStateInterface, 'field' | 'rating' | 'isRatingCeiling' | 'difficulty'>): string =>
    new GameStateSerializer().encodeState({
        field,
        timelineEvents: [],
        kind: SharedPayloadKindEnum.Puzzle,
        maxMistakes: SHARED_PUZZLE_MAX_MISTAKES,
        isChallengeRun: false,
        score: 0,
        candidates: {},
        anchorSeconds: 0,
        pencilCount: null,
        screenshotCount: null,
        rating: Math.round(rating * RATING_WIRE_SCALE),
        isRatingCeiling,
        difficulty
    });
