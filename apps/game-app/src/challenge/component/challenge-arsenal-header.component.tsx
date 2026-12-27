import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { use } from 'react';
import { Text, View } from 'react-native';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ChallengeMaxTechniqueTilesConstant } from '../constant/challenge-max-technique-tiles.constant.ts';
import { ChallengeArsenalHeaderStyles as styles } from '../style/challenge-arsenal-header.style.ts';
import { getChallengeTechniqueSummary } from '../util/get-challenge-technique-summary.util.ts';

import type { ChallengeTechniqueEventInterface } from '../interface/challenge-technique-event.interface.ts';

interface Props {
    readonly events: ChallengeTechniqueEventInterface[];
}

export const ChallengeArsenalHeader = ({ events }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const arsenalCardCount = Math.min(getChallengeTechniqueSummary(events).length, ChallengeMaxTechniqueTilesConstant);
    const arsenalTagText = t({
        message: plural(arsenalCardCount, { one: '# technique', other: '# techniques' })
    });
    const arsenalLabelStyle = [styles.arsenalLabel, { color: theme.colors.text.hint }];
    const arsenalTagStyle = [styles.arsenalTag, { color: theme.colors.text.hint }];

    return (
        <View style={styles.arsenalHeader}>
            <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={arsenalLabelStyle}>
                {t`Rival's arsenal`}
            </Text>
            <Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={arsenalTagStyle}>
                {arsenalTagText}
            </Text>
        </View>
    );
};
