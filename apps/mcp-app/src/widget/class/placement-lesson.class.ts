import { HintRegionKindEnum, StepScriptStepKindEnum, getCellKey, getDeductionRegion } from '@suuudokuuu/field-core';
import { CandidateContext, SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { emptyStepState } from '../constant/empty-step-state.constant.ts';
import { houseKinds } from '../constant/house-kinds.constant.ts';
import { cellName } from '../util/cell-name.util.ts';
import { unitName } from '../util/unit-name.util.ts';
import { unitNumber } from '../util/unit-number.util.ts';

import { HouseEvidence } from './house-evidence.class.ts';

import type { HintPageInterface } from '../interface/hint-page.interface.ts';
import type {
    FieldSnapshotInterface,
    HintRegionInterface,
    StepScriptCandidateInterface,
    StepScriptInterface
} from '@suuudokuuu/field-core';
import type { Sudoku } from '@suuudokuuu/generator';

const buildHiddenEvidence = (
    placement: StepScriptCandidateInterface,
    region: HintRegionInterface,
    evidence: HouseEvidence
): HintPageInterface => {
    const { cell, value } = placement;
    const { eliminatedCandidates, patternCellKeys, ruledOutCells } = evidence;
    const text = evidence.describeWitnesses(value, region);

    return {
        region,
        previewTarget: cell,
        stepState: { ...emptyStepState, patternCellKeys, eliminatedCandidates },
        text,
        announcement: `${text} Crossed cells are ${ruledOutCells.map(cellName).join(', ')}.`
    };
};

export class PlacementLesson {
    constructor(
        private readonly script: StepScriptInterface,
        private readonly placement: StepScriptCandidateInterface
    ) {}

    buildResultPage(sudoku: Sudoku, earlierEliminations: FieldSnapshotInterface['eliminatedCandidates']): HintPageInterface {
        const { cell, value } = this.placement;
        const { script } = this;
        const context = CandidateContext.fromSudoku(sudoku).withEliminations(script.eliminations);
        const earlierByCell = new Map(Object.entries(earlierEliminations));
        const targetKey = getCellKey(cell);
        const competingCells = context
            .getBlankCells()
            .filter(
                candidate =>
                    context.getCandidates(candidate).includes(value) &&
                    !(earlierByCell.get(getCellKey(candidate))?.includes(value) ?? false)
            );
        const houses = houseKinds.map(kind => ({ kind, number: unitNumber(cell, kind) }));
        const survivingHouses = houses.filter(({ kind, number }) =>
            competingCells.every(candidate => getCellKey(candidate) === targetKey || unitNumber(candidate, kind) !== number)
        );
        const revealIndex = script.steps.findLastIndex(step => step.kind === StepScriptStepKindEnum.RevealCandidates);
        const preferred = getDeductionRegion(script.steps, revealIndex);
        const house =
            survivingHouses.find(region => preferred?.kind === region.kind && preferred.number === region.number) ?? survivingHouses.at(0);
        const text = isDefined(house)
            ? `The crossed digits leave ${unitName(house)}'s ${value} here.`
            : `The crossed digits leave only ${value} here in row ${cell.y + 1}.`;
        const marks = isDefined(house) ? this.getHouseEvidence(sudoku.Field, house) : null;

        return this.buildPlacementPage(house ?? null, text, marks);
    }

    buildSingleLesson(field: FieldSnapshotInterface['field']): readonly HintPageInterface[] {
        const { steps, technique } = this.script;
        const { cell, value } = this.placement;
        const region = getDeductionRegion(steps, 0);
        if (technique === SolutionTechniqueEnum.HiddenSingle && isDefined(region) && region.kind !== HintRegionKindEnum.CELL) {
            const marks = this.getHouseEvidence(field, region);

            return [
                buildHiddenEvidence(this.placement, region, marks),
                this.buildPlacementPage(region, `So ${unitName(region)}'s ${value} can only go here.`, marks)
            ];
        }
        if (technique === SolutionTechniqueEnum.FullHouse && isDefined(region) && region.kind !== HintRegionKindEnum.CELL) {
            return [this.buildPlacementPage(region, `Only ${value} is missing in ${unitName(region)}.`)];
        }

        const text =
            technique === SolutionTechniqueEnum.Guess
                ? `The solution puts ${value} in ${cellName(cell)}.`
                : `Row ${cell.y + 1}, its column and box leave only ${value} here.`;

        return [this.buildPlacementPage(null, text)];
    }

    private getHouseEvidence(field: FieldSnapshotInterface['field'], region: HintRegionInterface): HouseEvidence {
        const { cell, value } = this.placement;
        const targetCellKey = getCellKey(cell);

        return new HouseEvidence(
            field.flat().filter(candidate => getCellKey(candidate) !== targetCellKey),
            value,
            region
        );
    }

    private buildPlacementPage(region: HintRegionInterface | null, text: string, marks?: HouseEvidence | null): HintPageInterface {
        const { cell, value } = this.placement;
        const targetCellKey = getCellKey(cell);

        return {
            region,
            target: cell,
            stepState: {
                ...emptyStepState,
                targetCellKey,
                placedValues: new Map([[targetCellKey, value]]),
                patternCellKeys: marks?.patternCellKeys ?? emptyStepState.patternCellKeys,
                eliminatedCandidates: marks?.eliminatedCandidates ?? emptyStepState.eliminatedCandidates
            },
            text,
            announcement: `${text} The surviving cell is ${cellName(cell)}.`
        };
    }
}
