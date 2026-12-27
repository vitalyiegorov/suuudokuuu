import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AutoCandidatesButton } from '../../game/component/auto-candidates-button.component.tsx';
import { HintButton } from '../../game/component/hint-button.component.tsx';
import { InputModeButton } from '../../game/component/input-mode-button.component.tsx';
import { RedoButton } from '../../game/component/redo-button.component.tsx';
import { UndoButton } from '../../game/component/undo-button.component.tsx';
import { HiddenFromAccessibilityPropsConstant } from '../../game/constant/hidden-from-accessibility-props.constant.ts';
import { useCurrentRunValue } from '../../game/hook/use-current-run-value.hook.ts';
import { useGameSnapshot } from '../../game/hook/use-game-snapshot.hook.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { GameInputToolsStyles as styles } from '../style/game-input-tools.style.ts';

export const GameInputTools = () => {
    const snapshot = useGameSnapshot();
    const { isLeftHanded } = useSettings();
    const isHardcoreRun = useCurrentRunValue(currentRun => currentRun.maxMistakes === 0);
    const canUseHistoryControls = useCurrentRunValue(currentRun => !currentRun.isChallengeRun && currentRun.maxMistakes !== 0);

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
                {isHardcoreRun ? null : <AutoCandidatesButton sizeStyle={styles.toolButton} />}
                <HintButton sizeStyle={styles.toolButton} />
            </View>

            <InputModeButton sizeStyle={styles.primaryToolButton} />
        </View>
    );
};
