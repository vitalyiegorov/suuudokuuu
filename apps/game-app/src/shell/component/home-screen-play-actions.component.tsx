import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { getContrastRatio, parseColor } from '@suuudokuuu/theme';
import { Link } from 'expo-router';
import { use } from 'react';
import { Pressable, View } from 'react-native';

import { isNotEmptyString } from '@rnw-community/shared';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { GameContext } from '../../game/context/game.context.ts';
import { useConfirmRunReplacement } from '../../game/hook/use-confirm-run-replacement.hook.ts';
import { useCurrentRunValue } from '../../game/hook/use-current-run-value.hook.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { HomeScreenSelectorsEnum } from '../enum/home-screen-selectors.enum.ts';
import { HomeScreenStyles as styles } from '../style/home-screen.style.ts';

import { HomeScreenStartButton } from './home-screen-start-button.component.tsx';

import type { ParsedColorInterface } from '@suuudokuuu/theme';

const opaqueBlack: ParsedColorInterface = { red: 0, green: 0, blue: 0, alpha: 1 };

interface Props {
    readonly setupSummary: string;
}

export const HomeScreenPlayActions = ({ setupSummary }: Props) => {
    const { t } = useLingui();
    const { createFromSettings, isCreatingGame } = use(GameContext);
    const { theme } = use(ThemeContext);
    const { lastGameDifficulty: difficulty } = useSettings();
    const isGameStarted = useCurrentRunValue(currentRun => isNotEmptyString(currentRun.sudokuString));
    const confirmRunReplacement = useConfirmRunReplacement();

    const isHellSelected = difficulty === DifficultyEnum.Hell;
    const isInfinitySelected = difficulty === DifficultyEnum.Infinity;
    const isSpecialTierSelected = isHellSelected || isInfinitySelected;
    const plainButtonVariant = isGameStarted ? 'ghost' : 'primary';
    const specialButtonVariant = isHellSelected ? 'dangerFilled' : 'boardSelected';
    const variant = isSpecialTierSelected ? specialButtonVariant : plainButtonVariant;
    const plainButtonTextColor = isGameStarted ? theme.colors.text.primary : theme.colors.inkText;
    const { board, dangerText, inkText } = theme.colors;
    const infinityBackground = parseColor(board.selected) ?? opaqueBlack;
    const isSelectedTextLegible =
        getContrastRatio(parseColor(board.selectedText) ?? opaqueBlack, infinityBackground) >=
        getContrastRatio(parseColor(inkText) ?? opaqueBlack, infinityBackground);
    const infinityTextColor = isSelectedTextLegible ? board.selectedText : inkText;
    const specialButtonTextColor = isHellSelected ? dangerText : infinityTextColor;
    const startButtonTextColor = isSpecialTierSelected ? specialButtonTextColor : plainButtonTextColor;
    const startButtonTitleStyles = [styles.startButtonTitle, { color: startButtonTextColor }];
    const startButtonSubtitleStyles = [styles.startButtonSubtitle, { color: startButtonTextColor }];
    const importLinkTextStyles = [styles.importLinkText, { color: theme.colors.text.hint }];

    const handleStart = () => confirmRunReplacement(createFromSettings);

    return (
        <View style={styles.playActions}>
            <HomeScreenStartButton
                isLoading={isCreatingGame}
                onPress={handleStart}
                style={styles.primaryButton}
                testID={HomeScreenSelectorsEnum.StartButton}
                variant={variant}
            >
                <View style={styles.startButtonContent}>
                    <BlackText style={startButtonTitleStyles}>{isGameStarted ? t`Start new puzzle` : t`Start puzzle`}</BlackText>
                    <BlackText style={startButtonSubtitleStyles}>{setupSummary}</BlackText>
                </View>
            </HomeScreenStartButton>

            <Link asChild href="/import">
                <Pressable accessibilityRole="link" style={styles.importLink} testID={HomeScreenSelectorsEnum.ImportLink}>
                    <BlackText style={importLinkTextStyles}>
                        <Trans>Import a puzzle</Trans>
                    </BlackText>
                </Pressable>
            </Link>
        </View>
    );
};
