import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from '@suuudokuuu/ui';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { isPositiveNumber } from '@rnw-community/shared';

import { useTimerText } from '../../../@generic/hook/use-timer-text.hook.ts';
import { getDifficultyMessage } from '../../../@generic/util/get-difficulty-message.util.ts';
import { getLevelRatingText } from '../../../@generic/util/get-level-rating-text.util.ts';
import { getMistakesValueText } from '../../../@generic/util/get-mistakes-value-text.util.ts';
import { getRatingExplainerHref } from '../../../@generic/util/get-rating-explainer-href.util.ts';
import { Header } from '../../../chrome/component/header.component.tsx';
import { ReplayShareAction } from '../replay-share-action/replay-share-action.tsx';

import { ReplayHeaderSelectors } from './replay-header.selectors.ts';
import { ReplayHeaderStyles as styles } from './replay-header.styles.ts';

import type { CompletedGameType, CurrentRunType } from '@suuudokuuu/progress';
import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly game: CompletedGameType;
    readonly gameState: CurrentRunType;
}

export const ReplayHeader = ({ children, game, gameState }: Props) => {
    const { t } = useLingui();
    const elapsedTimeText = useTimerText(game.elapsedTime);
    const mistakesValue = getMistakesValueText(game.mistakes, game.maxMistakes);
    const hasRating = isPositiveNumber(game.rating);
    const levelText = getLevelRatingText(t(getDifficultyMessage(game.difficulty)), game.rating, game.isRatingCeiling);

    const handlePressLevel = () => {
        router.push(getRatingExplainerHref(game.rating, game.isRatingCeiling));
    };

    const levelTitle = (
        <Header
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            numberOfLines={1}
            style={styles.level}
            testID={ReplayHeaderSelectors.Level}
            text={levelText}
        />
    );

    return (
        <View style={styles.container}>
            <View style={styles.titleRow}>
                {children}
                {hasRating ? (
                    <Pressable accessibilityRole="button" onPress={handlePressLevel} style={styles.levelPressable}>
                        {levelTitle}
                    </Pressable>
                ) : (
                    levelTitle
                )}
                <ReplayShareAction gameState={gameState} />
            </View>

            <AppMetricStrip style={styles.strip}>
                <AppMetricStripValueItem
                    label={t`Mistakes`}
                    labelStyle={styles.label}
                    style={styles.item}
                    value={mistakesValue}
                    valueStyle={styles.value}
                />
                <AppMetricStripSeparator style={styles.separator} />
                <AppMetricStripValueItem
                    label={t`Time`}
                    labelStyle={styles.label}
                    style={styles.item}
                    value={elapsedTimeText}
                    valueStyle={styles.value}
                />
                <AppMetricStripSeparator style={styles.separator} />
                <AppMetricStripValueItem
                    label={t`Score`}
                    labelStyle={styles.label}
                    style={styles.item}
                    value={String(game.score)}
                    valueStyle={styles.value}
                />
            </AppMetricStrip>
        </View>
    );
};
