import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import LucideFlame from 'lucide-react-native/icons/flame';
import { use } from 'react';
import { View } from 'react-native';

import { applyColorAlpha } from '../../@generic/util/apply-color-alpha.util.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DailyTintAlpha } from '../constant/daily-tint-alpha.constant.ts';
import { DailyStreakPillSelectorsEnum } from '../enum/daily-streak-pill-selectors.enum.ts';
import { DailyStreakPillStyles as styles } from '../style/daily-streak-pill.style.ts';

const FlameIconSize = 20;

interface Props {
    readonly isTodaySolved: boolean;
    readonly streak: number;
}

export const DailyStreakPill = ({ isTodaySolved, streak }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const accentColor = applyColorAlpha(theme.colors.accent, 1);
    const flameFill = isTodaySolved ? accentColor : 'transparent';
    const rootStyles = [styles.root, { backgroundColor: applyColorAlpha(theme.colors.text.primary, DailyTintAlpha.chip) }];
    const streakStyles = [styles.streak, { color: theme.colors.text.primary }];

    return (
        <View
            accessibilityLabel={t({ message: plural(streak, { one: '# day streak', other: '# day streak' }) })}
            accessibilityRole="text"
            accessible
            style={rootStyles}
            testID={DailyStreakPillSelectorsEnum.Root}
        >
            <LucideFlame color={accentColor} fill={flameFill} size={FlameIconSize} />

            <BlackText style={streakStyles} testID={DailyStreakPillSelectorsEnum.Streak}>
                {streak}
            </BlackText>
        </View>
    );
};
