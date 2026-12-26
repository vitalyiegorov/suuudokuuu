import { Trans } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { getContrastRatio, parseColor } from '@suuudokuuu/theme';
import { Link } from 'expo-router';
import { use } from 'react';
import { Pressable, View } from 'react-native';

import { BlackText } from '../../../../@generic/components/black-text/black-text.tsx';
import { ThemeContext } from '../../../../theme/context/theme.context.tsx';
import { HomeScreenStartButton } from '../home-screen-start-button/home-screen-start-button.tsx';
import { HomeScreenSelectors } from '../home-screen.selectors.ts';
import { HomeScreenStyles as styles } from '../home-screen.styles.ts';

import type { ParsedColorInterface } from '@suuudokuuu/theme';

const opaqueBlack: ParsedColorInterface = { red: 0, green: 0, blue: 0, alpha: 1 };

interface Props {
    readonly difficulty: DifficultyEnum;
    readonly isLoading: boolean;
    readonly onStart: () => void;
    readonly startButtonSubtitle: string;
    readonly startButtonText: string;
    readonly startButtonVariant: 'ghost' | 'primary';
}

export const HomeScreenPlayActions = (props: Props) => {
    const { difficulty, isLoading, onStart, startButtonSubtitle, startButtonText, startButtonVariant } = props;
    const { theme } = use(ThemeContext);
    const isHellSelected = difficulty === DifficultyEnum.Hell;
    const isInfinitySelected = difficulty === DifficultyEnum.Infinity;
    const isSpecialTierSelected = isHellSelected || isInfinitySelected;
    const specialButtonVariant = isHellSelected ? 'dangerFilled' : 'boardSelected';
    const variant = isSpecialTierSelected ? specialButtonVariant : startButtonVariant;
    const plainButtonTextColor = startButtonVariant === 'primary' ? theme.colors.inkText : theme.colors.text.primary;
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

    return (
        <View style={styles.playActions}>
            <HomeScreenStartButton
                isLoading={isLoading}
                onPress={onStart}
                style={styles.primaryButton}
                testID={HomeScreenSelectors.StartButton}
                variant={variant}
            >
                <View style={styles.startButtonContent}>
                    <BlackText style={startButtonTitleStyles}>{startButtonText}</BlackText>
                    <BlackText style={startButtonSubtitleStyles}>{startButtonSubtitle}</BlackText>
                </View>
            </HomeScreenStartButton>

            <Link asChild href="/import">
                <Pressable accessibilityRole="link" style={styles.importLink} testID={HomeScreenSelectors.ImportLink}>
                    <BlackText style={importLinkTextStyles}>
                        <Trans>Import a puzzle</Trans>
                    </BlackText>
                </Pressable>
            </Link>
        </View>
    );
};
