import { useLingui } from '@lingui/react/macro';
import LucideGrid3x3 from 'lucide-react-native/icons/grid-3x3';
import { use } from 'react';

import { AppIconButton } from '../../../@generic/components/app-icon-button/app-icon-button.tsx';
import { GameScreenSelectors } from '../../../screens/components/game-screen/game-screen.selectors.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { GameContext } from '../../context/game.context.tsx';
import { useGameSnapshot } from '../../hooks/use-game-snapshot.hook.ts';
import { gameToggleAutoCandidates } from '../../utils/game-toggle-auto-candidates.util.ts';

import type { StyleProp, ViewStyle } from 'react-native';

interface Props {
    readonly sizeStyle: StyleProp<ViewStyle>;
}

export const AutoCandidatesButton = ({ sizeStyle }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const { engine } = use(GameContext);
    const snapshot = useGameSnapshot();

    const handleCandidates = () => {
        gameToggleAutoCandidates(engine);
    };

    const isActive = !snapshot.showAutoCandidates;
    const buttonVariant = isActive ? 'inverted' : 'primary';
    const iconColor = isActive ? theme.colors.surface.raisedText : theme.colors.inkText;
    const autoCandidatesAccessibilityState = { checked: snapshot.showAutoCandidates };

    return (
        <AppIconButton
            accessibilityLabel={t`Show all candidates`}
            accessibilityRole="togglebutton"
            accessibilityState={autoCandidatesAccessibilityState}
            onPress={handleCandidates}
            style={sizeStyle}
            testID={GameScreenSelectors.TipsButton}
            variant={buttonVariant}
        >
            <LucideGrid3x3 color={iconColor} />
        </AppIconButton>
    );
};
