import { HintRegionKindEnum, getCellKey } from '@suuudokuuu/field-core';

import { isDefined } from '@rnw-community/shared';

import { houseKinds } from '../constants/house-kinds.constant';
import { joinNumbers } from '../utils/join-numbers.util';
import { unitName } from '../utils/unit-name.util';
import { unitNumber } from '../utils/unit-number.util';

import type { HintRegionInterface } from '@suuudokuuu/field-core';
import type { CellInterface } from '@suuudokuuu/generator';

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
            const name = kind.toLowerCase();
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
