import { MinimumBoardFontScaleConstant, MinimumCellFontSizeConstant } from '../constant/font-size.constant.ts';

export const getFittedFontSize = (requestedFontSize: number, maximumFontSize: number, fontScale: number): number =>
    Math.max(
        MinimumCellFontSizeConstant,
        Math.min(requestedFontSize * Math.max(MinimumBoardFontScaleConstant, fontScale), maximumFontSize)
    );
