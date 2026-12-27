import { useLingui } from '@lingui/react/macro';
import LucidePause from 'lucide-react-native/icons/pause';
import LucideSettings from 'lucide-react-native/icons/settings';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AppIconButton } from '../../../../@generic/components/app-icon-button/app-icon-button.tsx';
import { ExitIcon } from '../../../../@generic/components/exit-icon/exit-icon.tsx';
import { GameScreenSelectors } from '../game-screen.selectors.ts';

import { GameActionsStyles as styles } from './game-actions.styles.ts';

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
                    testID={GameScreenSelectors.PauseButton}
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
                testID={GameScreenSelectors.SettingsButton}
                variant="inverted"
            >
                <LucideSettings color={actionIconColor} />
            </AppIconButton>
            <AppIconButton
                accessibilityLabel={t`Stop this run`}
                hitSlop={10}
                onPress={onExit}
                testID={GameScreenSelectors.QuitButton}
                variant="inverted"
            >
                <ExitIcon color={actionIconColor} />
            </AppIconButton>
        </View>
    );
};
