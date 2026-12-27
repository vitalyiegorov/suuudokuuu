import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import LucideCheck from 'lucide-react-native/icons/check';
import { use } from 'react';

import { CelebrationPulse } from '../../chrome/component/celebration-pulse.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { GameResultHeroIconSize } from '../constant/game-result-hero-icon-size.constant.ts';

import { GameResultHeroValue } from './game-result-hero-value.component.tsx';
import { GameResultHero } from './game-result-hero.component.tsx';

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
