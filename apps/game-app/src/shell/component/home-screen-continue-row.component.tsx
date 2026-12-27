import { Trans } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import Play from 'lucide-react-native/icons/play';
import { use } from 'react';
import { Pressable, View } from 'react-native';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { useResumeGame } from '../../game/hook/use-resume-game.hook.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { HomeScreenSelectorsEnum } from '../enum/home-screen-selectors.enum.ts';
import { HomeScreenStyles as styles } from '../style/home-screen.style.ts';

const ContinueIconSize = 18;

interface Props {
    readonly currentElapsedTimeText: string;
    readonly currentProgressText: string;
}

export const HomeScreenContinueRow = ({ currentElapsedTimeText, currentProgressText }: Props) => {
    const { theme } = use(ThemeContext);
    const handleContinue = useResumeGame();

    const continueRowStyles = [styles.continueRow, { backgroundColor: theme.colors.ink }];
    const continueIconStyles = [styles.continueIcon, { backgroundColor: theme.colors.inkText }];
    const continueTitleStyles = [styles.continueTitle, { color: theme.colors.inkText }];
    const continueElapsedStyles = [styles.continueElapsed, { color: theme.colors.inkText }];
    const continueProgressTextStyles = [styles.continueProgressText, { color: theme.colors.inkText }];

    return (
        <Pressable
            accessibilityRole="button"
            onPress={handleContinue}
            style={continueRowStyles}
            testID={HomeScreenSelectorsEnum.ResumeButton}
        >
            <View style={styles.continueContent}>
                <View style={continueIconStyles}>
                    <Play color={theme.colors.ink} fill={theme.colors.ink} size={ContinueIconSize} />
                </View>

                <View style={styles.continueCopy}>
                    <BlackText maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} numberOfLines={1} style={continueTitleStyles}>
                        <Trans>Continue</Trans>
                    </BlackText>
                    <BlackText maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} numberOfLines={1} style={continueElapsedStyles}>
                        {currentElapsedTimeText}
                    </BlackText>
                </View>

                <BlackText
                    maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                    numberOfLines={1}
                    style={continueProgressTextStyles}
                >
                    {currentProgressText}
                </BlackText>
            </View>
        </Pressable>
    );
};
