import { Trans } from '@lingui/react/macro';
import { use } from 'react';
import { View } from 'react-native';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DailyRecentSolvesSelectorsEnum } from '../enum/daily-recent-solves-selectors.enum.ts';
import { DailyRecentSolvesStyles as styles } from '../style/daily-recent-solves.style.ts';

import { DailyRecentSolveRow } from './daily-recent-solve-row.component.tsx';

import type { DailyCompletedDayInterface } from '../interface/daily-completed-day.interface.ts';

interface Props {
    readonly days: readonly DailyCompletedDayInterface[];
}

export const DailyRecentSolves = ({ days }: Props) => {
    const { theme } = use(ThemeContext);

    const eyebrowStyles = [styles.eyebrow, { color: theme.colors.text.hint }];
    const emptyStyles = [styles.empty, { color: theme.colors.text.hint }];
    const rows = days.map((day, index) => ({ day, hasTopDivider: index > 0 }));
    const listStyles = [styles.list, { backgroundColor: theme.colors.surface.group }];

    return (
        <View style={styles.root} testID={DailyRecentSolvesSelectorsEnum.Root}>
            <BlackText style={eyebrowStyles}>
                <Trans>Recent solves</Trans>
            </BlackText>

            {days.length > 0 ? (
                <View style={listStyles}>
                    {rows.map(({ day, hasTopDivider }) => (
                        <DailyRecentSolveRow day={day} hasTopDivider={hasTopDivider} key={day.dayNumber} />
                    ))}
                </View>
            ) : (
                <BlackText style={emptyStyles} testID={DailyRecentSolvesSelectorsEnum.Empty}>
                    <Trans>No solves yet. Today&rsquo;s puzzle is waiting.</Trans>
                </BlackText>
            )}
        </View>
    );
};
