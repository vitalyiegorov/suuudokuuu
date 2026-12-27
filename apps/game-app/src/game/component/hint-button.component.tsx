import { useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import LucideLightbulb from 'lucide-react-native/icons/lightbulb';
import { use, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { AppIconButton } from '../../chrome/component/app-icon-button.component.tsx';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { HintButtonSelectorsEnum } from '../enum/hint-button-selectors.enum.ts';
import { useCurrentRunValue } from '../hook/use-current-run-value.hook.ts';
import { useGameSnapshot } from '../hook/use-game-snapshot.hook.ts';
import { useHintSearch } from '../hook/use-hint-search.hook.ts';

import type { GameHintAvailabilityInterface } from '../interface/game-hint-availability.interface.ts';
import type { HostInstance, StyleProp, ViewStyle } from 'react-native';

const gatedDifficulties = new Set<DifficultyEnum>([DifficultyEnum.Nightmare, DifficultyEnum.Hell, DifficultyEnum.Infinity]);

const gameIsHintAvailable = ({ difficulty, isChallengeRun, allowHintsOnHardDifficulties }: GameHintAvailabilityInterface): boolean => {
    if (isChallengeRun) {
        return false;
    }

    return allowHintsOnHardDifficulties || !gatedDifficulties.has(difficulty);
};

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
            testID={HintButtonSelectorsEnum.Root}
            variant="inverted"
        >
            <LucideLightbulb color={iconColor} />
        </AppIconButton>
    );
};
