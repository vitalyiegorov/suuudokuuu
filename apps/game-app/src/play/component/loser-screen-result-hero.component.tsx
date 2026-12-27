import { Trans, useLingui } from '@lingui/react/macro';
import LucideCircleX from 'lucide-react-native/icons/circle-x';
import { use } from 'react';
import { View } from 'react-native';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { GameResultHeroIconSize } from '../constant/game-result-hero-icon-size.constant.ts';
import { LoserScreenSelectorsEnum } from '../enum/loser-screen-selectors.enum.ts';
import { LoserScreenResultHeroStyles as styles } from '../style/loser-screen-result-hero.style.ts';

import { GameResultHeroValue } from './game-result-hero-value.component.tsx';
import { GameResultHero } from './game-result-hero.component.tsx';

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
            <GameResultHeroValue
                eyebrowText={t`You got to`}
                testID={LoserScreenSelectorsEnum.ProgressValue}
                valueText={progressPercentText}
            />

            <View style={reasonPillStyles}>
                <LucideCircleX color={theme.colors.danger} size={18} strokeWidth={2.6} />

                <BlackText style={reasonTextStyles}>
                    <Trans>Too many mistakes</Trans>
                </BlackText>
            </View>
        </GameResultHero>
    );
};
