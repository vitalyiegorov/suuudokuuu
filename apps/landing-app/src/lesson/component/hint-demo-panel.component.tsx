import { HintLevelEnum, HintRegionKindEnum, buildStepScriptState } from '@suuudokuuu/field-core';
import { TECHNIQUE_NAMES } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { formatCellLabel } from '../../technique/util/format-cell-label.util.ts';
import { renderTechniqueNarration } from '../../technique/util/render-technique-narration.util.ts';

import type { FieldEngine, HintRegionInterface, StepScriptInterface } from '@suuudokuuu/field-core';

const HINT_LEVEL_NAMES: Readonly<Record<HintLevelEnum, string>> = {
    [HintLevelEnum.TECHNIQUE]: 'Technique',
    [HintLevelEnum.PATTERN]: 'Pattern',
    [HintLevelEnum.WALKTHROUGH]: 'Walkthrough'
};

const describeRegion = (hintRegion: HintRegionInterface | null): string => {
    if (!isDefined(hintRegion)) {
        return '';
    }

    if (hintRegion.kind === HintRegionKindEnum.ROW) {
        return ` in row ${hintRegion.number}`;
    }

    if (hintRegion.kind === HintRegionKindEnum.COLUMN) {
        return ` in column ${hintRegion.number}`;
    }

    if (hintRegion.kind === HintRegionKindEnum.BOX) {
        return ` in box ${hintRegion.number}`;
    }

    return isDefined(hintRegion.cell) ? ` around ${formatCellLabel(hintRegion.cell)}` : '';
};

interface Props {
    engine: FieldEngine;
    hintLevel: HintLevelEnum;
    hintPageCount: number;
    hintPageIndex: number;
    stepIndex: number;
    stepScript: StepScriptInterface;
}

export const HintDemoPanel = ({ engine, hintLevel, hintPageCount, hintPageIndex, stepIndex, stepScript }: Props) => {
    const handleBack = () => engine.hintBack();

    const handleNext = () => void engine.hintNext();

    const handleApply = () => engine.applyStepScript();

    const handleClose = () => engine.stopStepScript();

    const techniqueName = TECHNIQUE_NAMES[stepScript.technique];
    const { hintRegion } = buildStepScriptState(stepScript, stepIndex, hintLevel);
    const currentStep = stepScript.steps.at(stepIndex);
    const patternCellLabels = stepScript.patternCells.map(formatCellLabel).join(', ');
    const walkthroughText = isDefined(currentStep) ? renderTechniqueNarration(currentStep) : '';
    const levelTexts: Readonly<Record<HintLevelEnum, string>> = {
        [HintLevelEnum.TECHNIQUE]: `Look for a ${techniqueName}${describeRegion(hintRegion)}.`,
        [HintLevelEnum.PATTERN]: `The ${techniqueName} pattern is highlighted on the board: ${patternCellLabels}.`,
        [HintLevelEnum.WALKTHROUGH]: walkthroughText
    };
    const isLastPage = hintPageIndex >= hintPageCount - 1;
    const isFirstPage = hintPageIndex === 0;
    const levelHeading = `Hint level: ${HINT_LEVEL_NAMES[hintLevel]} (${hintPageIndex + 1} of ${hintPageCount})`;

    return (
        <div className="hint-demo__panel" role="group" aria-label="Hint">
            <p className="hint-demo__level">{levelHeading}</p>
            <p aria-live="polite" className="hint-demo__narration">
                {levelTexts[hintLevel]}
            </p>
            <div className="hint-demo__controls">
                <button className="technique-embed__action" disabled={isFirstPage} onClick={handleBack} type="button">
                    Previous hint
                </button>
                <button className="technique-embed__action" disabled={isLastPage} onClick={handleNext} type="button">
                    Next hint
                </button>
                <button className="technique-embed__action" disabled={!isLastPage} onClick={handleApply} type="button">
                    Apply to the board
                </button>
                <button className="technique-embed__action" onClick={handleClose} type="button">
                    Close hint
                </button>
            </div>
        </div>
    );
};
