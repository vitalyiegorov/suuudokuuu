import type { BWDarkTheme } from '../../../../theme/constant/bw-theme.constant.ts';

export interface FieldCellBackgroundColorParamsInterface {
    readonly isActive: boolean;
    readonly isActiveValue: boolean;
    readonly isCellHighlighted: boolean;
    readonly isEmpty: boolean;
    readonly isHintCell: boolean;
    readonly isTargetCell: boolean;
    readonly isWrong: boolean;
    readonly showAreas: boolean;
    readonly showFilledNumbers: boolean;
    readonly showIdenticalNumbers: boolean;
    readonly theme: typeof BWDarkTheme;
}
