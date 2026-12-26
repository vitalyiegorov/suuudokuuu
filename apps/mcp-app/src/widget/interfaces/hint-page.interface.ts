import type { HintRegionInterface, StepScriptStateInterface } from '@suuudokuuu/field-core';
import type { CellInterface } from '@suuudokuuu/generator';

export interface HintPageInterface {
    readonly region: HintRegionInterface | null;
    readonly target?: CellInterface;
    readonly previewTarget?: CellInterface;
    readonly stepState: StepScriptStateInterface;
    readonly text: string;
    readonly announcement: string;
}
