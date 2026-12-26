import { use } from 'react';
import { View } from 'react-native';

import { isEmptyArray } from '@rnw-community/shared';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ChallengeAwayBandsSelectorsEnum } from '../enum/challenge-away-bands-selectors.enum.ts';
import { ChallengeAwayBandsStyles as styles } from '../style/challenge-away-bands.style.ts';

import type { ChallengeAwayRangeInterface } from '../interface/challenge-away-range.interface.ts';

const BandOpacity = 0.22;
const MinimumBandPercent = 1.2;

interface Props {
    readonly ranges: ChallengeAwayRangeInterface[];
    readonly variant: 'default' | 'inverted';
}

export const ChallengeAwayBands = ({ ranges, variant }: Props) => {
    const { theme } = use(ThemeContext);

    if (isEmptyArray(ranges)) {
        return null;
    }

    const bandColor = variant === 'inverted' ? theme.colors.inkText : theme.colors.text.primary;

    return (
        <View pointerEvents="none" style={styles.container} testID={ChallengeAwayBandsSelectorsEnum.Root}>
            {ranges.map(range => {
                const widthPercent = Math.max(MinimumBandPercent, range.endPercent - range.startPercent);
                const bandStyle = [
                    styles.band,
                    {
                        backgroundColor: bandColor,
                        left: `${range.startPercent}%` as const,
                        opacity: BandOpacity,
                        width: `${widthPercent}%` as const
                    }
                ];
                const bandKey = `away-band-${range.startPercent}-${range.endPercent}`;

                return <View key={bandKey} style={bandStyle} />;
            })}
        </View>
    );
};
