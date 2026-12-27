import { useLingui } from '@lingui/react/macro';
import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';

import { Alert } from '../../@generic/components/alert/alert.ts';
import { useCurrentRun } from '../query/use-current-run.query.ts';
import { useElapsedTime } from '../query/use-elapsed-time.query.ts';

import { useShareGameState } from './use-share-game-state/use-share-game-state.hook.ts';

export const useShareGame = () => {
    const { t } = useLingui();
    const state = { ...useCurrentRun(), elapsedTime: useElapsedTime() };
    const sharePuzzle = useShareGameState(SharedPayloadKindEnum.Puzzle, state);
    const shareHandoff = useShareGameState(SharedPayloadKindEnum.Handoff, state);

    return () => {
        Alert(t`Share this game`, t`Send the puzzle to solve from scratch, or hand off your run to continue elsewhere.`, [
            { text: t`Cancel`, style: 'cancel' },
            { text: t`Share puzzle`, onPress: sharePuzzle },
            { text: t`Continue elsewhere`, onPress: shareHandoff }
        ]);
    };
};
