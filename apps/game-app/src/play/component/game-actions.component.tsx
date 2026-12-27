import { useLingui } from '@lingui/react/macro';
import { useAppLayout } from '@suuudokuuu/ui';
import { useRouter } from 'expo-router';
import LucidePause from 'lucide-react-native/icons/pause';
import LucideSettings from 'lucide-react-native/icons/settings';
import { use } from 'react';
import { View } from 'react-native';

import { emptyFn } from '@rnw-community/shared';

import { AppIconButton } from '../../chrome/component/app-icon-button.component.tsx';
import { useCurrentRunValue } from '../../game/hook/use-current-run-value.hook.ts';
import { runCurrentRunCommand } from '../../game/util/run-current-run-command.util.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { GameScreenSelectorsEnum } from '../enum/game-screen-selectors.enum.ts';
import { GameActionsStyles as styles } from '../style/game-actions.style.ts';

import { ExitIcon } from './exit-icon.component.tsx';
import { GameShareButton } from './game-share-button.component.tsx';

interface Props {
    readonly onExit: () => void;
}

export const GameActions = ({ onExit }: Props) => {
    const router = useRouter();
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const { sizeClass } = useAppLayout();
    const isChallengeRun = useCurrentRunValue(currentRun => currentRun.isChallengeRun);

    const iconColor = theme.colors.surface.raisedText;
    const hasShareButton = sizeClass === 'wide' && !isChallengeRun;

    const handlePause = () => {
        const openPauseScreen = () => router.replace('/pause');

        void runCurrentRunCommand(currentRunService => currentRunService.pause()).then(openPauseScreen, openPauseScreen);
    };

    const handleOpenSettings = () => {
        void runCurrentRunCommand(currentRunService => currentRunService.pause(false)).catch(emptyFn);
        router.push('/game-settings');
    };

    return (
        <View style={styles.actions}>
            {isChallengeRun ? null : (
                <AppIconButton
                    accessibilityLabel={t`Pause`}
                    hitSlop={10}
                    onPress={handlePause}
                    testID={GameScreenSelectorsEnum.PauseButton}
                    variant="inverted"
                >
                    <LucidePause color={iconColor} />
                </AppIconButton>
            )}
            {hasShareButton ? <GameShareButton iconColor={iconColor} /> : null}
            <AppIconButton
                accessibilityLabel={t`Game settings`}
                hitSlop={10}
                onPress={handleOpenSettings}
                testID={GameScreenSelectorsEnum.SettingsButton}
                variant="inverted"
            >
                <LucideSettings color={iconColor} />
            </AppIconButton>
            <AppIconButton
                accessibilityLabel={t`Stop this run`}
                hitSlop={10}
                onPress={onExit}
                testID={GameScreenSelectorsEnum.QuitButton}
                variant="inverted"
            >
                <ExitIcon color={iconColor} />
            </AppIconButton>
        </View>
    );
};
