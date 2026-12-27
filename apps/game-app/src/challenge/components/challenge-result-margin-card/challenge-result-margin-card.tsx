import { plural } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant, MaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { use } from 'react';
import { Text, View } from 'react-native';

import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { ChallengeResultEnum } from '../../enums/challenge-result.enum.ts';
import { useChallengeResultMarginText } from '../../hooks/use-challenge-result-margin-text.hook.ts';
import { ChallengeResultScreenSelectors } from '../challenge-result-screen/challenge-result-screen.selectors.ts';

import { ChallengeResultMarginCardStyles as styles } from './challenge-result-margin-card.styles.ts';

import type { ChallengeDurationPartsInterface } from '../../interfaces/challenge-duration.interface.ts';

interface Props {
    readonly durationParts: ChallengeDurationPartsInterface;
    readonly result: ChallengeResultEnum;
    readonly lostByMistakes: boolean;
    readonly mistakes: number;
    readonly playerTimeText: string;
    readonly opponentTimeText: string;
}

export const ChallengeResultMarginCard = (props: Props) => {
    const { durationParts, result, lostByMistakes, mistakes, playerTimeText, opponentTimeText } = props;

    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const marginText = useChallengeResultMarginText(durationParts, result);
    const mistakesText = t({ message: plural(mistakes, { one: '# mistake', other: '# mistakes' }) });

    let labelText = t`Result`;
    let valueText = marginText;
    if (lostByMistakes) {
        labelText = t`Out of mistakes`;
        valueText = mistakesText;
    } else if (result === ChallengeResultEnum.WON) {
        labelText = t`Winning margin`;
    } else if (result === ChallengeResultEnum.LOST) {
        labelText = t`Time behind`;
    }

    const labelStyle = [styles.label, { color: theme.colors.text.hint }];
    const valueStyle = [styles.value, { color: theme.colors.text.primary }];
    const captionStyle = [styles.caption, { color: theme.colors.text.hint }];
    const dividerStyle = [styles.divider, { backgroundColor: theme.colors.text.hint }];
    const timeLabelStyle = [styles.timeLabel, { color: theme.colors.text.hint }];
    const timeValueStyle = [styles.timeValue, { color: theme.colors.text.primary }];

    return (
        <View style={styles.card}>
            <View style={styles.textColumn}>
                <Text maxFontSizeMultiplier={MaxFontSizeMultiplierConstant} style={labelStyle}>
                    {labelText}
                </Text>
                <Text
                    maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                    style={valueStyle}
                    testID={ChallengeResultScreenSelectors.MarginValue}
                >
                    {valueText}
                </Text>
                {lostByMistakes ? (
                    <Text maxFontSizeMultiplier={MaxFontSizeMultiplierConstant} style={captionStyle}>
                        <Trans>Did not finish the board</Trans>
                    </Text>
                ) : null}
            </View>

            <View style={dividerStyle} />

            <View style={styles.timesRow}>
                <View style={styles.timeSide}>
                    <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={timeLabelStyle}>
                        <Trans>You</Trans>
                    </Text>
                    <Text
                        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                        style={timeValueStyle}
                        testID={ChallengeResultScreenSelectors.YourTimeValue}
                    >
                        {playerTimeText}
                    </Text>
                </View>
                <View style={styles.timeSideEnd}>
                    <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={timeLabelStyle}>
                        <Trans>Rival</Trans>
                    </Text>
                    <Text
                        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
                        style={timeValueStyle}
                        testID={ChallengeResultScreenSelectors.OpponentTimeValue}
                    >
                        {opponentTimeText}
                    </Text>
                </View>
            </View>
        </View>
    );
};
