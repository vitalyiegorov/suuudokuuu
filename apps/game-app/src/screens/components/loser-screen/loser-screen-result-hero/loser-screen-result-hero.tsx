import { Trans, useLingui } from '@lingui/react/macro';
import LucideCircleX from 'lucide-react-native/icons/circle-x';
import { use } from 'react';
import { View } from 'react-native';

import { BlackText } from '../../../../@generic/components/black-text/black-text.tsx';
import { GameResultHeroIconSize } from '../../../../@generic/components/game-result-hero/constant/game-result-hero-icon-size.constant.ts';
import { GameResultHeroValue } from '../../../../@generic/components/game-result-hero/game-result-hero-value/game-result-hero-value.tsx';
import { GameResultHero } from '../../../../@generic/components/game-result-hero/game-result-hero.tsx';
import { ThemeContext } from '../../../../theme/context/theme.context.tsx';
import { LoserScreenSelectors } from '../loser-screen.selectors.ts';

import { LoserScreenResultHeroStyles as styles } from './loser-screen-result-hero.styles.ts';

interface Props {
    readonly detailsText: string;
    readonly progressPercent: number;
}

export const LoserScreenResultHero = ({ detailsText, progressPercent }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const reasonPillStyles = [styles.reasonPill, { backgroundColor: 'transparent', borderColor: theme.colors.danger }];
    const reasonTextStyles = [styles.reasonText, { color: theme.colors.danger }];
    const progressPercentText = `${progressPercent}%`;

    return (
        <GameResultHero
            descriptorText={detailsText}
            icon={<LucideCircleX color={theme.colors.danger} size={GameResultHeroIconSize} strokeWidth={2.2} />}
            titleText={t`Better luck next time!`}
        >
            <GameResultHeroValue eyebrowText={t`You got to`} testID={LoserScreenSelectors.ProgressValue} valueText={progressPercentText} />

            <View style={reasonPillStyles}>
                <LucideCircleX color={theme.colors.danger} size={18} strokeWidth={2.6} />

                <BlackText style={reasonTextStyles}>
                    <Trans>Too many mistakes</Trans>
                </BlackText>
            </View>
        </GameResultHero>
    );
};
