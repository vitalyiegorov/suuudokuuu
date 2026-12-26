import { use } from 'react';

import { TechniqueGlyph } from '../../../challenge/components/technique-glyph/technique-glyph.tsx';
import { getTechniqueTierColor } from '../../../challenge/utils/get-technique-tier-color.util.ts';
import { getTechniqueTier } from '../../../challenge/utils/get-technique-tier.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';

import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

interface Props {
    readonly technique: SolutionTechniqueEnum;
    readonly size: number;
    readonly gap: number;
}

export const HistoryTechniqueTierGlyph = ({ technique, size, gap }: Props) => {
    const { theme } = use(ThemeContext);

    const tier = getTechniqueTier(technique);

    return (
        <TechniqueGlyph
            accentColor={theme.colors.danger}
            dimColor={theme.colors.overlayDark}
            gap={gap}
            litColor={getTechniqueTierColor(tier, theme, 'inverted')}
            size={size}
            technique={technique}
        />
    );
};
