import { useWindowDimensions } from 'react-native';

import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { fontSizeMultipliers } from '../constant/font-size-multipliers.constant.ts';
import { getFittedFontSize } from '../util/get-fitted-font-size.util.ts';

const candidateFontSizeDivider = 3;
const candidateFontSizeCapDivider = 3.7;

export const useCandidateFontSize = (boardCellSize: number) => {
    const fontSizeMultiplier = fontSizeMultipliers[useSettings().fontSize];
    const { fontScale } = useWindowDimensions();

    return getFittedFontSize(
        (boardCellSize / candidateFontSizeDivider) * fontSizeMultiplier,
        boardCellSize / candidateFontSizeCapDivider,
        fontScale
    );
};
