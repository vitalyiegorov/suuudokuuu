import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AutoCandidatesButton } from '../../../../game/components/auto-candidates-button/auto-candidates-button.tsx';
import { HintButton } from '../../../../game/components/hint-button/hint-button.tsx';
import { InputModeButton } from '../../../../game/components/input-mode-button/input-mode-button.tsx';
import { RedoButton } from '../../../../game/components/redo-button/redo-button.tsx';
import { UndoButton } from '../../../../game/components/undo-button/undo-button.tsx';
import { HiddenFromAccessibilityPropsConstant } from '../../../../game/constant/hidden-from-accessibility-props.constant.ts';
import { useGameSnapshot } from '../../../../game/hooks/use-game-snapshot.hook.ts';
import { useCurrentRunValue } from '../../../../game/query/use-current-run.query.ts';

import { GameInputToolsStyles as styles } from './game-input-tools.styles.ts';

interface Props {
    readonly hideAutoCandidates: boolean;
    readonly isLeftHanded: boolean;
}

export const GameInputTools = ({ hideAutoCandidates, isLeftHanded }: Props) => {
    const snapshot = useGameSnapshot();
    const canUseHistoryControls = useCurrentRunValue(({ isChallengeRun, maxMistakes }) => !isChallengeRun && maxMistakes !== 0);

    const areToolsHidden = isDefined(snapshot.stepScript);
    const toolsPointerEvents = areToolsHidden ? 'none' : 'auto';

    return (
        <View
            pointerEvents={toolsPointerEvents}
            style={styles.inputControls(isLeftHanded, areToolsHidden)}
            {...(areToolsHidden && HiddenFromAccessibilityPropsConstant)}
        >
            <View style={styles.utilityGroup}>
                {canUseHistoryControls ? (
                    <>
                        <UndoButton sizeStyle={styles.toolButton} />
                        <RedoButton sizeStyle={styles.toolButton} />
                    </>
                ) : null}
                {hideAutoCandidates ? null : <AutoCandidatesButton sizeStyle={styles.toolButton} />}
                <HintButton sizeStyle={styles.toolButton} />
            </View>

            <InputModeButton sizeStyle={styles.primaryToolButton} />
        </View>
    );
};
