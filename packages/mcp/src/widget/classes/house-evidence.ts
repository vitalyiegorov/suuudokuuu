import { HintRegionKindEnum, StepScriptStepKindEnum, getBoxNumber, getCellKey, getHintRegion } from '@suuudokuuu/field-core';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import type { HintRegionInterface, StepScriptCandidateInterface, StepScriptStepType } from '@suuudokuuu/field-core';
import type { CellInterface } from '@suuudokuuu/generator';

const unitNames = {
    [HintRegionKindEnum.BOX]: 'box',
    [HintRegionKindEnum.ROW]: 'row',
    [HintRegionKindEnum.COLUMN]: 'column',
    [HintRegionKindEnum.CELL]: 'cell'
};

export const houseKinds = [HintRegionKindEnum.BOX, HintRegionKindEnum.ROW, HintRegionKindEnum.COLUMN];

export const unitNumber = (cell: CellInterface, kind: HintRegionKindEnum): number =>
    ({
        [HintRegionKindEnum.ROW]: cell.y + 1,
        [HintRegionKindEnum.COLUMN]: cell.x + 1,
        [HintRegionKindEnum.CELL]: 0,
        [HintRegionKindEnum.BOX]: getBoxNumber(cell)
    })[kind];

export const unitName = ({ kind, number }: HintRegionInterface): string => `${unitNames[kind]} ${number}`;

export const cellName = ({ x, y }: CellInterface): string => `row ${y + 1} column ${x + 1}`;

const joinNumbers = (values: readonly number[]) =>
    values.length < 2 ? values.join('') : `${values.slice(0, -1).join(', ')} and ${values.at(-1)}`;

export class HouseEvidence {
    readonly eliminatedCandidates = new Map<string, number[]>();
    readonly patternCellKeys = new Set<string>();
    readonly ruledOutCells: readonly CellInterface[];
    private readonly witnessUnits = new Map<HintRegionKindEnum, Set<number>>();
    private readonly hasEarlierEliminations: boolean;

    constructor(field: readonly CellInterface[], value: number, allowedCellKeys: ReadonlySet<string>, region: HintRegionInterface) {
        const witnesses = field.filter(cell => cell.value === value);
        this.ruledOutCells = field.filter(
            cell => cell.value === 0 && unitNumber(cell, region.kind) === region.number && !allowedCellKeys.has(getCellKey(cell))
        );
        const witnessedCount = this.ruledOutCells.filter(cell => {
            this.eliminatedCandidates.set(getCellKey(cell), [value]);

            return this.recordWitness(witnesses, cell, region.kind);
        }).length;
        this.hasEarlierEliminations = witnessedCount < this.ruledOutCells.length;
    }

    describeWitnesses(value: number, region: HintRegionInterface): string {
        const units = [HintRegionKindEnum.ROW, HintRegionKindEnum.COLUMN, HintRegionKindEnum.BOX].flatMap(kind => {
            const numbers = this.witnessUnits.get(kind);
            if (!isDefined(numbers)) {
                return [];
            }
            const sorted = [...numbers].sort((left, right) => left - right);
            const name = unitNames[kind];
            const label = sorted.length === 1 ? name : `${name}${kind === HintRegionKindEnum.BOX ? 'es' : 's'}`;

            return [`${label} ${joinNumbers(sorted)}`];
        });
        const house = unitName(region);
        if (units.length === 0) {
            return `Earlier steps ruled out the other ${value}s in ${house}.`;
        }
        if (this.hasEarlierEliminations) {
            return `The ${value}s in ${units.join(' and ')} and earlier steps rule out the rest of ${house}.`;
        }

        const witnesses =
            this.patternCellKeys.size === 1
                ? `The ${value} in ${units.join(' and ')} rules`
                : `The ${value}s in ${units.join(' and ')} rule`;

        return `${witnesses} out the rest of ${house}.`;
    }

    private recordWitness(witnesses: readonly CellInterface[], cell: CellInterface, regionKind: HintRegionKindEnum): boolean {
        const witness =
            witnesses.find(candidate => candidate.group === cell.group) ??
            witnesses.find(candidate => candidate.y === cell.y) ??
            witnesses.find(candidate => candidate.x === cell.x);
        if (!isDefined(witness)) {
            return false;
        }

        this.patternCellKeys.add(getCellKey(witness));
        for (const kind of houseKinds) {
            const number = unitNumber(witness, kind);
            if (kind !== regionKind && number === unitNumber(cell, kind)) {
                const units = this.witnessUnits.get(kind) ?? new Set<number>();
                units.add(number);
                this.witnessUnits.set(kind, units);
            }
        }

        return true;
    }
}

const describeLineElimination = (
    { technique, cells, values }: StepScriptStepType['narration'],
    eliminations: readonly StepScriptCandidateInterface[]
) => {
    const [firstCell] = cells;
    const [value] = values;
    const isPointing = technique === SolutionTechniqueEnum.PointingPair || technique === SolutionTechniqueEnum.PointingTriple;
    if (
        (!isPointing && technique !== SolutionTechniqueEnum.BoxLineReduction) ||
        !isDefined(firstCell) ||
        values.length !== 1 ||
        eliminations.some(elimination => elimination.value !== value)
    ) {
        return null;
    }
    const box = { kind: HintRegionKindEnum.BOX, number: unitNumber(firstCell, HintRegionKindEnum.BOX) };
    const kind = cells.every(cell => cell.y === firstCell.y) ? HintRegionKindEnum.ROW : HintRegionKindEnum.COLUMN;
    const line = { kind, number: unitNumber(firstCell, kind) };
    if (!isPointing) {
        return {
            region: box,
            text: `${unitName(line)}'s ${value} must go in ${unitName(box)}, so cross out the other ${value}s there.`,
            pointing: null
        };
    }

    return {
        region: line,
        text: `Cross out the ${value}s in ${unitName(line)} outside ${unitName(box)}.`,
        pointing: { box, line, value }
    };
};

export const describeHouseElimination = (
    pattern: StepScriptStepType | undefined,
    eliminations: readonly StepScriptCandidateInterface[]
) => {
    if (pattern?.kind !== StepScriptStepKindEnum.RevealCandidates) {
        return null;
    }

    const { technique, values, unitCells } = pattern.narration;
    if (!isDefined(unitCells)) {
        return describeLineElimination(pattern.narration, eliminations);
    }

    const unit = getHintRegion(unitCells);
    if (!isDefined(unit)) {
        return null;
    }

    const isHidden = [SolutionTechniqueEnum.HiddenPair, SolutionTechniqueEnum.HiddenTriple, SolutionTechniqueEnum.HiddenQuad].includes(
        technique
    );
    const digits = joinNumbers(values);
    const text = isHidden
        ? `In ${unitName(unit)}, ${digits} go here. Cross out the rest.`
        : `These cells need ${digits}. Cross them out elsewhere in ${unitName(unit)}.`;

    return { region: null, text, pointing: null };
};
