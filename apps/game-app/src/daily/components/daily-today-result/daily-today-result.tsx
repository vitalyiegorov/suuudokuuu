import { useLingui } from '@lingui/react/macro';
import LucideCheck from 'lucide-react-native/icons/check';
import { use } from 'react';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { applyColorAlpha } from '../../../@generic/utils/apply-color-alpha.util.ts';
import { getDifficultyMessage } from '../../../@generic/utils/get-difficulty-message.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { DailyTodayResultStats } from '../daily-today-result-stats/daily-today-result-stats.tsx';

import { DailyTodayResultSelectors } from './daily-today-result.selectors.ts';
import { DailyTodayResultStyles as styles } from './daily-today-result.styles.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { DailyResultType } from '@suuudokuuu/progress';

const TickIconSize = 13;
const TickStrokeWidth = 3;

interface Props {
    readonly difficulty: DifficultyEnum | undefined;
    readonly result: DailyResultType | undefined;
}

export const DailyTodayResult = ({ difficulty, result }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const difficultyLabel = t(getDifficultyMessage(difficulty));
    const tickStyles = [styles.tick, { backgroundColor: applyColorAlpha(theme.colors.accent, 1) }];
    const titleStyles = [styles.title, { color: theme.colors.text.primary }];

    return (
        <View style={styles.root} testID={DailyTodayResultSelectors.Root}>
            <View style={styles.titleRow}>
                <View style={tickStyles}>
                    <LucideCheck color={theme.colors.background} size={TickIconSize} strokeWidth={TickStrokeWidth} />
                </View>

                <BlackText numberOfLines={1} style={titleStyles}>
                    {t`Solved today · ${difficultyLabel}`}
                </BlackText>
            </View>

            {isDefined(result) ? <DailyTodayResultStats result={result} /> : null}
        </View>
    );
};
