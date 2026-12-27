import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';

import { useCurrentRun } from './use-current-run.hook.ts';
import { useElapsedTime } from './use-elapsed-time.hook.ts';
import { useShareGameState } from './use-share-game-state.hook.ts';

export const useShareGame = () => {
    const state = { ...useCurrentRun(), elapsedTime: useElapsedTime() };

    return useShareGameState(SharedPayloadKindEnum.Puzzle, state);
};
