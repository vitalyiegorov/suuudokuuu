import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { findDailyDifficulty } from '@suuudokuuu/puzzle-forge';
import LucideClock from 'lucide-react-native/icons/clock';
import { use } from 'react';
import { View } from 'react-native';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { TimeConstant } from '../../../@generic/constant/time.constant.ts';
import { applyColorAlpha } from '../../../@generic/util/apply-color-alpha.util.ts';
import { getDifficultyMessage } from '../../../@generic/util/get-difficulty-message.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.ts';
import { DailyTintAlpha } from '../../constants/daily-tint-alpha.constant.ts';
import { DailyDifficultyBars } from '../daily-difficulty-bars/daily-difficulty-bars.tsx';

import { DailyNextPuzzleBarSelectors } from './daily-next-puzzle-bar.selectors.ts';
import { DailyNextPuzzleBarStyles as styles } from './daily-next-puzzle-bar.styles.ts';

import type { ReactNode } from 'react';

const ClockIconSize = 18;

interface Props {
    readonly children: ReactNode;
    readonly nowMs: number;
    readonly todayDayNumber: number;
}

export const DailyNextPuzzleBar = ({ children, nowMs, todayDayNumber }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const { hint, primary } = theme.colors.text;
    const tomorrowDifficulty = findDailyDifficulty(todayDayNumber + 1);
    const secondsUntilTomorrow = Math.max(
        0,
        (todayDayNumber + 1) * TimeConstant.secondsPerDay - Math.floor(nowMs / TimeConstant.millisecondsPerSecond)
    );
    const hours = Math.floor(secondsUntilTomorrow / TimeConstant.secondsPerHour);
    const minutes = Math.floor((secondsUntilTomorrow % TimeConstant.secondsPerHour) / TimeConstant.secondsPerMinute);
    const hoursText = t({ message: plural(hours, { one: '# hr', other: '# hr' }) });
    const minutesText = t({ message: plural(minutes, { one: '# min', other: '# min' }) });
    const rootStyles = [
        styles.root,
        { backgroundColor: applyColorAlpha(primary, DailyTintAlpha.divider), borderColor: applyColorAlpha(primary, DailyTintAlpha.outline) }
    ];
    const countdownStyles = [styles.countdown, { color: primary }];
    const tomorrowTextStyles = [styles.tomorrowText, { color: hint }];

    return (
        <View style={rootStyles} testID={DailyNextPuzzleBarSelectors.Root}>
            <LucideClock color={applyColorAlpha(primary, DailyTintAlpha.secondaryText)} size={ClockIconSize} />

            <View style={styles.texts}>
                <BlackText numberOfLines={2} style={countdownStyles} testID={DailyNextPuzzleBarSelectors.Countdown}>
                    {t`New puzzle in ${hoursText} ${minutesText}`}
                </BlackText>

                <View style={styles.tomorrow}>
                    <BlackText style={tomorrowTextStyles}>{t`Tomorrow:`}</BlackText>

                    <DailyDifficultyBars color={hint} difficulty={tomorrowDifficulty} />

                    <BlackText style={tomorrowTextStyles}>{t(getDifficultyMessage(tomorrowDifficulty))}</BlackText>
                </View>
            </View>

            {children}
        </View>
    );
};
