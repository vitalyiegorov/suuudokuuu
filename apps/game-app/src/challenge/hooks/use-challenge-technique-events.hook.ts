import { useCurrentRun } from '../../game/query/use-current-run.query.ts';
import { decodeSharedGameState } from '../../game/utils/decode-shared-game-state.util.ts';
import { getRunTechniqueEvents } from '../utils/get-run-technique-events.util.ts';

import type { ChallengeTechniqueEventInterface } from '../interfaces/challenge-technique-event.interface.ts';

export const useChallengeTechniqueEvents = (): ChallengeTechniqueEventInterface[] => {
    const { challengeState } = useCurrentRun();

    const rivalGameState = decodeSharedGameState(challengeState).gameState;

    return getRunTechniqueEvents(rivalGameState.challengeTimelineEvents, rivalGameState.sudokuString);
};
