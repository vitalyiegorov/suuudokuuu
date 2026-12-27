import { useLingui } from '@lingui/react/macro';
import LucideCheck from 'lucide-react-native/icons/check';
import { use } from 'react';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { applyColorAlpha } from '../../@generic/util/apply-color-alpha.util.ts';
import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DailyTodayResultSelectorsEnum } from '../enum/daily-today-result-selectors.enum.ts';
import { DailyTodayResultStyles as styles } from '../style/daily-today-result.style.ts';

import { DailyTodayResultStats } from './daily-today-result-stats.component.tsx';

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
        <View style={styles.root} testID={DailyTodayResultSelectorsEnum.Root}>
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
