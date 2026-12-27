import { useLingui } from '@lingui/react/macro';
import LucideLightbulb from 'lucide-react-native/icons/lightbulb';
import { use, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AppIconButton } from '../../../@generic/components/app-icon-button/app-icon-button.tsx';
import { useSettings } from '../../../settings/query/use-settings.query.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { useGameSnapshot } from '../../hooks/use-game-snapshot.hook.ts';
import { useHintSearch } from '../../hooks/use-hint-search.hook.ts';
import { useCurrentRunValue } from '../../query/use-current-run.query.ts';
import { gameIsHintAvailable } from '../../utils/game-is-hint-available.util.ts';

import { HintButtonSelectors } from './hint-button.selectors.ts';

import type { HostInstance, StyleProp, ViewStyle } from 'react-native';

interface Props {
    readonly sizeStyle: StyleProp<ViewStyle>;
}

export const HintButton = ({ sizeStyle }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const snapshot = useGameSnapshot();

    const difficulty = useCurrentRunValue(currentRun => currentRun.difficulty);
    const isChallengeRun = useCurrentRunValue(currentRun => currentRun.isChallengeRun);
    const { allowHintsOnHardDifficulties } = useSettings();
    const { isSearchingHint, searchHint } = useHintSearch();

    const buttonRef = useRef<HostInstance>(null);
    const wasHintOpenRef = useRef(false);

    const handleHint = () => {
        searchHint();
    };

    const isHintOpen = isDefined(snapshot.stepScript);
    const isDisabled = isHintOpen || snapshot.isWon;
    const accessibilityLabel = isSearchingHint ? t`Finding a hint` : t`Hint`;
    const iconColor = isDisabled ? theme.colors.text.hint : theme.colors.surface.raisedText;

    useEffect(() => {
        if (Platform.OS === 'web' && wasHintOpenRef.current && !isHintOpen) {
            buttonRef.current?.focus();
        }
        wasHintOpenRef.current = isHintOpen;
    }, [isHintOpen]);

    if (!gameIsHintAvailable({ difficulty, isChallengeRun, allowHintsOnHardDifficulties })) {
        return null;
    }

    return (
        <AppIconButton
            accessibilityLabel={accessibilityLabel}
            disabled={isDisabled}
            hitSlop={10}
            isLoading={isSearchingHint}
            onPress={handleHint}
            ref={buttonRef}
            style={sizeStyle}
            testID={HintButtonSelectors.Root}
            variant="inverted"
        >
            <LucideLightbulb color={iconColor} />
        </AppIconButton>
    );
};
