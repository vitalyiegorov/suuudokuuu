import { Trans, useLingui } from '@lingui/react/macro';
import { AppSurfaceCard } from '@suuudokuuu/ui';
import LucideSparkles from 'lucide-react-native/icons/sparkles';
import LucideTrophy from 'lucide-react-native/icons/trophy';
import { use } from 'react';
import { Text } from 'react-native';

import { CelebrationPulse } from '../../../../@generic/components/celebration-pulse/celebration-pulse.tsx';
import { GameResultHeroIconSize } from '../../../../@generic/components/game-result-hero/constant/game-result-hero-icon-size.constant.ts';
import { GameResultHeroValue } from '../../../../@generic/components/game-result-hero/game-result-hero-value/game-result-hero-value.tsx';
import { GameResultHero } from '../../../../@generic/components/game-result-hero/game-result-hero.tsx';
import { ThemeContext } from '../../../../theme/context/theme.context.tsx';

import { winnerResultHeroGetCelebrationVariant } from './utils/winner-result-hero-get-celebration-variant.util.ts';
import { WinnerResultHeroStyles as styles } from './winner-result-hero.styles.ts';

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
