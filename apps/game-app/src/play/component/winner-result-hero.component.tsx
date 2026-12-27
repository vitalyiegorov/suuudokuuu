import { Trans, useLingui } from '@lingui/react/macro';
import { AppSurfaceCard } from '@suuudokuuu/ui';
import LucideSparkles from 'lucide-react-native/icons/sparkles';
import LucideTrophy from 'lucide-react-native/icons/trophy';
import { use } from 'react';
import { Text } from 'react-native';

import { CelebrationPulse } from '../../chrome/component/celebration-pulse.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { GameResultHeroIconSize } from '../constant/game-result-hero-icon-size.constant.ts';
import { WinnerResultHeroStyles as styles } from '../style/winner-result-hero.style.ts';
import { winnerResultHeroGetCelebrationVariant } from '../util/winner-result-hero-get-celebration-variant.util.ts';

import { GameResultHeroValue } from './game-result-hero-value.component.tsx';
import { GameResultHero } from './game-result-hero.component.tsx';

import type { DifficultyEnum } from '@suuudokuuu/generator';

const HeroPulseSize = 96;
const PersonalBestIconSize = 20;

interface Props {
    readonly descriptorText: string;
    readonly difficulty: DifficultyEnum;
    readonly isPersonalBest: boolean;
    readonly scoreText: string;
}

export const WinnerResultHero = ({ descriptorText, difficulty, isPersonalBest, scoreText }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const personalBestCardStyles = [styles.personalBestCard, { backgroundColor: 'transparent', borderColor: theme.colors.surface.border }];
    const personalBestTextStyles = [styles.personalBestText, { color: theme.colors.text.primary }];
    const celebrationVariant = winnerResultHeroGetCelebrationVariant(difficulty);

    return (
        <GameResultHero
            descriptorText={descriptorText}
            icon={
                <CelebrationPulse color={theme.colors.text.primary} size={HeroPulseSize} variant={celebrationVariant}>
                    <LucideTrophy color={theme.colors.text.primary} size={GameResultHeroIconSize} strokeWidth={2.2} />
                </CelebrationPulse>
            }
            titleText={t`Winner, winner!`}
        >
            <GameResultHeroValue eyebrowText={t`Final score`} valueText={scoreText} />

            {isPersonalBest ? (
                <AppSurfaceCard size="compact" style={personalBestCardStyles}>
                    <LucideSparkles color={theme.colors.text.primary} size={PersonalBestIconSize} strokeWidth={2.2} />
                    <Text style={personalBestTextStyles}>
                        <Trans>New personal best</Trans>
                    </Text>
                </AppSurfaceCard>
            ) : null}
        </GameResultHero>
    );
};
