import { useLingui } from '@lingui/react';
import { use } from 'react';

import { techniqueLabelsConstant } from '../../@generic/constant/technique-labels.constant.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { getTechniqueTierColor } from '../util/get-technique-tier-color.util.ts';

import { ChallengeStatTile } from './challenge-stat-tile.component.tsx';
import { TechniqueGlyph } from './technique-glyph.component.tsx';

import type { ChallengeTechniqueSummaryItemInterface } from '../interface/challenge-technique-summary-item.interface.ts';

const GLYPH_SIZE = 34;
const GLYPH_GAP = 4;

interface Props {
    readonly item: ChallengeTechniqueSummaryItemInterface;
    readonly testID: string;
}

export const ChallengeTechniqueTile = ({ item, testID }: Props) => {
    const { _ } = useLingui();
    const { theme } = use(ThemeContext);

    return (
        <ChallengeStatTile count={item.count} label={_(techniqueLabelsConstant[item.technique])} testID={testID}>
            <TechniqueGlyph
                accentColor={theme.colors.danger}
                dimColor={theme.colors.overlayDark}
                gap={GLYPH_GAP}
                litColor={getTechniqueTierColor(item.tier, theme, 'inverted')}
                size={GLYPH_SIZE}
                technique={item.technique}
            />
        </ChallengeStatTile>
    );
};
