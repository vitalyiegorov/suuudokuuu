import { Trans } from '@lingui/react/macro';
import { getSudokuProgress } from '@suuudokuuu/progress';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import Play from 'lucide-react-native/icons/play';
import { use } from 'react';
import { Pressable, View } from 'react-native';

import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { useCurrentRun } from '../../game/hook/use-current-run.hook.ts';
import { useElapsedTime } from '../../game/hook/use-elapsed-time.hook.ts';
import { useResumeGame } from '../../game/hook/use-resume-game.hook.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { HomeScreenSelectorsEnum } from '../enum/home-screen-selectors.enum.ts';
import { HomeScreenStyles as styles } from '../style/home-screen.style.ts';

const ContinueIconSize = 18;

export const HomeScreenContinueRow = () => {
    const { theme } = use(ThemeContext);
    const progressText = `${getSudokuProgress(useCurrentRun()).percent}%`;
    const elapsedTimeText = useTimerText(useElapsedTime());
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
                        {elapsedTimeText}
                    </BlackText>
                </View>

                <BlackText
                    maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                    numberOfLines={1}
                    style={continueProgressTextStyles}
                >
                    {progressText}
                </BlackText>
            </View>
        </Pressable>
    );
};
