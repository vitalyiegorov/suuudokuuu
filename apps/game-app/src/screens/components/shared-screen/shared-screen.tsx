import { useLingui } from '@lingui/react/macro';
import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import { Redirect } from 'expo-router';
import { use } from 'react';
import { View } from 'react-native';

import { isNotEmptyString } from '@rnw-community/shared';

import { AppLinkButton } from '../../../@generic/components/app-link-button/app-link-button.tsx';
import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { Header } from '../../../@generic/components/header/header.tsx';
import { HomeHrefConstant } from '../../../@generic/constants/home-href.constant.ts';
import { useTimerText } from '../../../@generic/hooks/use-timer-text.hook.ts';
import { getDifficultyMessage } from '../../../@generic/utils/get-difficulty-message.util.ts';
import { getLevelRatingText } from '../../../@generic/utils/get-level-rating-text.util.ts';
import { ChallengeAcceptScreen } from '../../../challenge/components/challenge-accept-screen/challenge-accept-screen.tsx';
import { GameContext } from '../../../game/context/game.context.tsx';
import { decodeSharedGameState } from '../../../game/utils/decode-shared-game-state.util.ts';

import { SharedScreenSelectors } from './shared-screen.selectors.ts';
import { SharedScreenStyles as styles } from './shared-screen.styles.ts';

interface Props {
    readonly stateString: string;
}

export const SharedScreen = ({ stateString }: Props) => {
    const { t } = useLingui();
    const { createFromState, isCreatingGame } = use(GameContext);

    const { gameState, kind } = decodeSharedGameState(stateString);
    const resumeTimeText = useTimerText(gameState.elapsedTime);

    if (!isNotEmptyString(gameState.sudokuString)) {
        return <Redirect href={HomeHrefConstant} />;
    }

    const { challengeState, challengeTime } = gameState;

    const handleOpenPuzzle = () => {
        createFromState(gameState);
    };

    if (kind === SharedPayloadKindEnum.Challenge && isNotEmptyString(challengeState)) {
        return (
            <ChallengeAcceptScreen
                challengeState={challengeState}
                isLoading={isCreatingGame}
                onAccept={handleOpenPuzzle}
                opponentTotalTime={challengeTime}
            />
        );
    }

    const isHandoff = kind === SharedPayloadKindEnum.Handoff;
    const headerText = isHandoff ? t`Resume this game?` : t`Open shared puzzle?`;
    const confirmText = isHandoff ? t`Resume game` : t`Open puzzle`;
    const resumeSummary = `${resumeTimeText} · ${String(gameState.score)}`;
    const difficultyText = t(getDifficultyMessage(gameState.difficulty));
    const levelText = getLevelRatingText(difficultyText, gameState.rating, gameState.isRatingCeiling);

    return (
        <View style={styles.container} testID={SharedScreenSelectors.Root}>
            <View style={styles.headerColumn}>
                <Header text={headerText} />

                {isHandoff ? <Header text={resumeSummary} /> : null}

                <View style={styles.metaRow} testID={SharedScreenSelectors.Meta}>
                    <BlackText style={styles.metaText}>{levelText}</BlackText>
                </View>
            </View>

            <View style={styles.buttonsWrapper}>
                <AppLinkButton
                    isLoading={isCreatingGame}
                    onPress={handleOpenPuzzle}
                    testID={SharedScreenSelectors.ConfirmButton}
                    text={confirmText}
                />
                <AppLinkButton href={HomeHrefConstant} testID={SharedScreenSelectors.CancelButton} text={t`Cancel`} variant="ghost" />
            </View>
        </View>
    );
};
