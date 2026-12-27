import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';

import { useCurrentRun } from '../query/use-current-run.query.ts';
import { useElapsedTime } from '../query/use-elapsed-time.query.ts';

import { useShareGameState } from './use-share-game-state/use-share-game-state.hook.ts';

export const useShareGame = () => {
    const state = { ...useCurrentRun(), elapsedTime: useElapsedTime() };

    return useShareGameState(SharedPayloadKindEnum.Puzzle, state);
};
