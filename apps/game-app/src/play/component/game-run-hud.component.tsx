import { isNotEmptyString } from '@rnw-community/shared';

import { ChallengeRaceHud } from '../../challenge/component/challenge-race-hud.component.tsx';
import { ChallengeRecordHud } from '../../challenge/component/challenge-record-hud.component.tsx';
import { useCurrentRunValue } from '../../game/hook/use-current-run-value.hook.ts';

import { GameTechniqueBadge } from './game-technique-badge.component.tsx';

export const GameRunHud = () => {
    const isChallengeRun = useCurrentRunValue(currentRun => currentRun.isChallengeRun);
    const hasRival = useCurrentRunValue(currentRun => isNotEmptyString(currentRun.challengeState));

    if (!isChallengeRun) {
        return <GameTechniqueBadge />;
    }

    return hasRival ? <ChallengeRaceHud /> : <ChallengeRecordHud />;
};
