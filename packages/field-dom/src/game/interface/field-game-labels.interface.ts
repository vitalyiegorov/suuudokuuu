import type { FieldBoardLabelsInterface } from '../../board/interface/field-board-labels.interface';
import type { FieldStepPlayerLabelsInterface } from '../../step-player/interface/field-step-player-labels.interface';
import type { FieldNumberPadLabelsInterface } from './field-number-pad-labels.interface';

export interface FieldGameLabelsInterface {
    readonly board: FieldBoardLabelsInterface;
    readonly numberPad: FieldNumberPadLabelsInterface;
    readonly stepPlayer: FieldStepPlayerLabelsInterface;
}
