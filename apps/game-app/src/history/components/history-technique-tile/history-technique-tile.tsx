import { useLingui } from '@lingui/react';

import { techniqueLabelsConstant } from '../../../@generic/constants/technique-labels.constant.ts';
import { ChallengeStatTile } from '../../../challenge/components/challenge-stat-tile/challenge-stat-tile.tsx';
import { HistoryTechniqueTierGlyph } from '../history-technique-tier-glyph/history-technique-tier-glyph.tsx';

import { HistoryTechniqueTileStyles as styles } from './history-technique-tile.styles.ts';

import type { TechniqueUsageInterface } from '../../interfaces/technique-usage.interface.ts';

const GlyphSize = 33;
const GlyphGap = 3;

interface Props {
    readonly usage: TechniqueUsageInterface;
    readonly testID: string;
}

export const HistoryTechniqueTile = ({ usage, testID }: Props) => {
    const { _ } = useLingui();

    return (
        <ChallengeStatTile count={usage.count} label={_(techniqueLabelsConstant[usage.technique])} testID={testID} tileStyle={styles.tile}>
            <HistoryTechniqueTierGlyph gap={GlyphGap} size={GlyphSize} technique={usage.technique} />
        </ChallengeStatTile>
    );
};
