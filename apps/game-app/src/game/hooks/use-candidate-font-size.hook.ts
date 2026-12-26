import { useWindowDimensions } from 'react-native';

import { fontSizeMultipliers } from '../../settings/constant/font-size-multipliers.constant.ts';
import { useSettings } from '../../settings/query/use-settings.query.ts';
import { CandidateFontSizeCapDivider, CandidateFontSizeDivider } from '../constant/font-size.constant.ts';
import { getFittedFontSize } from '../utils/get-fitted-font-size.util.ts';

export const useCandidateFontSize = (boardCellSize: number) => {
    const fontSizeMultiplier = fontSizeMultipliers[useSettings().fontSize];
    const { fontScale } = useWindowDimensions();

    return getFittedFontSize(
        (boardCellSize / CandidateFontSizeDivider) * fontSizeMultiplier,
        boardCellSize / CandidateFontSizeCapDivider,
        fontScale
    );
};
