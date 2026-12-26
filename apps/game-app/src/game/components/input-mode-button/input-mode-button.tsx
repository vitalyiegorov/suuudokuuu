import { useLingui } from '@lingui/react/macro';
import LucidePencil from 'lucide-react-native/icons/pencil';
import { use } from 'react';

import { AppIconButton } from '../../../@generic/components/app-icon-button/app-icon-button.tsx';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { GameContext } from '../../context/game.context.tsx';
import { useGameSnapshot } from '../../hooks/use-game-snapshot.hook.ts';
import { gameToggleInputMode } from '../../utils/game-toggle-input-mode.util.ts';

import { InputModeButtonSelectors } from './input-mode-button.selectors.ts';

import type { StyleProp, ViewStyle } from 'react-native';

interface Props {
    readonly sizeStyle: StyleProp<ViewStyle>;
}

export const InputModeButton = ({ sizeStyle }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const { engine } = use(GameContext);
    const snapshot = useGameSnapshot();

    const handleToggle = () => {
        gameToggleInputMode(engine);
    };

    const isCandidateMode = snapshot.inputMode === 'candidate';
    const isActive = !isCandidateMode;
    const buttonVariant = isActive ? 'inverted' : 'primary';
    const iconColor = isActive ? theme.colors.surface.raisedText : theme.colors.inkText;
    const inputModeAccessibilityState = { checked: isCandidateMode };

    return (
        <AppIconButton
            accessibilityLabel={t`Notes mode`}
            accessibilityRole="togglebutton"
            accessibilityState={inputModeAccessibilityState}
            hitSlop={12}
            onPress={handleToggle}
            style={sizeStyle}
            testID={InputModeButtonSelectors.Root}
            variant={buttonVariant}
        >
            <LucidePencil color={iconColor} />
        </AppIconButton>
    );
};
