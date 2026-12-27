import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import LucideCheck from 'lucide-react-native/icons/check';
import { use } from 'react';

import { CelebrationPulse } from '../../../../@generic/components/celebration-pulse/celebration-pulse.tsx';
import { GameResultHeroIconSize } from '../../../../@generic/components/game-result-hero/constant/game-result-hero-icon-size.constant.ts';
import { GameResultHeroValue } from '../../../../@generic/components/game-result-hero/game-result-hero-value/game-result-hero-value.tsx';
import { GameResultHero } from '../../../../@generic/components/game-result-hero/game-result-hero.tsx';
import { ThemeContext } from '../../../../theme/context/theme.context.tsx';

const HeroPulseSize = 96;

interface Props {
    readonly descriptorText: string;
    readonly moveCount: number;
}

export const WinnerCalmResultHero = ({ descriptorText, moveCount }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const moveCountText = t({ message: plural(moveCount, { one: '# move', other: '# moves' }) });

    return (
        <GameResultHero
            descriptorText={descriptorText}
            icon={
                <CelebrationPulse color={theme.colors.text.primary} size={HeroPulseSize}>
                    <LucideCheck color={theme.colors.text.primary} size={GameResultHeroIconSize} strokeWidth={2.2} />
                </CelebrationPulse>
            }
            titleText={t`Puzzle complete`}
        >
            <GameResultHeroValue eyebrowText={t`Solved in`} valueText={moveCountText} />
        </GameResultHero>
    );
};
