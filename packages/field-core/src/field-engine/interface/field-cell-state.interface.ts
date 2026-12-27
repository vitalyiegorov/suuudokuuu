import type { FieldCellContentInterface } from './field-cell-content.interface.ts';

export interface FieldCellStateInterface {
    readonly activeCandidate?: number;
    readonly content: FieldCellContentInterface;
    readonly hintValue?: number;
    readonly isActiveValue: boolean;
    readonly isHighlighted: boolean;
    readonly isHintCell: boolean;
    readonly isTargetCell: boolean;
    readonly patternCandidates: readonly number[];
    readonly shouldShowCandidates: boolean;
}
