import { useLingui } from '@lingui/react/macro';
import LucidePause from 'lucide-react-native/icons/pause';
import LucideSettings from 'lucide-react-native/icons/settings';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AppIconButton } from '../../chrome/component/app-icon-button.component.tsx';
import { GameScreenSelectorsEnum } from '../enum/game-screen-selectors.enum.ts';
import { GameActionsStyles as styles } from '../style/game-actions.style.ts';

import { ExitIcon } from './exit-icon.component.tsx';

import type { ReactNode } from 'react';

interface Props {
    readonly actionIconColor: string;
    readonly onExit: () => void;
    readonly onOpenSettings: () => void;
    readonly children?: ReactNode;
    readonly onPause?: () => void;
}

export const GameActions = ({ actionIconColor, onExit, onOpenSettings, onPause, children }: Props) => {
    const { t } = useLingui();

    return (
        <View style={styles.actions}>
            {isDefined(onPause) ? (
                <AppIconButton
                    accessibilityLabel={t`Pause`}
                    hitSlop={10}
                    onPress={onPause}
                    testID={GameScreenSelectorsEnum.PauseButton}
                    variant="inverted"
                >
                    <LucidePause color={actionIconColor} />
                </AppIconButton>
            ) : null}
            {children}
            <AppIconButton
                accessibilityLabel={t`Game settings`}
                hitSlop={10}
                onPress={onOpenSettings}
                testID={GameScreenSelectorsEnum.SettingsButton}
                variant="inverted"
            >
                <LucideSettings color={actionIconColor} />
            </AppIconButton>
            <AppIconButton
                accessibilityLabel={t`Stop this run`}
                hitSlop={10}
                onPress={onExit}
                testID={GameScreenSelectorsEnum.QuitButton}
                variant="inverted"
            >
                <ExitIcon color={actionIconColor} />
            </AppIconButton>
        </View>
    );
};
