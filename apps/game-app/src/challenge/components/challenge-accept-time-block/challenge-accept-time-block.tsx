import { Trans } from '@lingui/react/macro';
import { DisplayMaxFontSizeMultiplierConstant, MaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { use } from 'react';
import { Text, View } from 'react-native';

import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { ChallengeAcceptScreenSelectors } from '../challenge-accept-screen/challenge-accept-screen.selectors.ts';

import { ChallengeAcceptTimeBlockStyles as styles } from './challenge-accept-time-block.styles.ts';

interface Props {
    readonly opponentTotalTimeText: string;
}

export const ChallengeAcceptTimeBlock = ({ opponentTotalTimeText }: Props) => {
    const { theme } = use(ThemeContext);

    const timeLabelStyle = [styles.timeLabel, { color: theme.colors.text.hint }];
    const timeValueStyle = [styles.timeValue, { color: theme.colors.text.primary }];

    return (
        <View style={styles.timeBlock}>
            <Text maxFontSizeMultiplier={MaxFontSizeMultiplierConstant} style={timeLabelStyle}>
                <Trans>Their time to beat</Trans>
            </Text>
            <Text
                maxFontSizeMultiplier={DisplayMaxFontSizeMultiplierConstant}
                style={timeValueStyle}
                testID={ChallengeAcceptScreenSelectors.OpponentTime}
            >
                {opponentTotalTimeText}
            </Text>
        </View>
    );
};
