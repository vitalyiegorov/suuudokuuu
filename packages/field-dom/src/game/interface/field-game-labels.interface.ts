import type { FieldBoardLabelsInterface } from '../../board/interface/field-board-labels.interface.ts';
import type { FieldStepPlayerLabelsInterface } from '../../step-player/interface/field-step-player-labels.interface.ts';
import type { FieldNumberPadLabelsInterface } from './field-number-pad-labels.interface.ts';

export interface FieldGameLabelsInterface {
    readonly board: FieldBoardLabelsInterface;
    readonly numberPad: FieldNumberPadLabelsInterface;
    readonly stepPlayer: FieldStepPlayerLabelsInterface;
}
