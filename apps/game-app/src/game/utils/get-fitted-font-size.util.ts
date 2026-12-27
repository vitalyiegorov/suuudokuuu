import { MinimumBoardFontScaleConstant, MinimumCellFontSizeConstant } from '../constant/font-size.constant';

export const getFittedFontSize = (requestedFontSize: number, maximumFontSize: number, fontScale: number): number =>
    Math.max(
        MinimumCellFontSizeConstant,
        Math.min(requestedFontSize * Math.max(MinimumBoardFontScaleConstant, fontScale), maximumFontSize)
    );
