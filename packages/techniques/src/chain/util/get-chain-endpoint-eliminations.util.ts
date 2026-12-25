import { isDefined } from '@rnw-community/shared';

import { getCommonPeerEliminations } from '../../@generic/util/get-common-peer-eliminations.util';
import { isSameCell } from '../../@generic/util/is-same-cell.util';

import { getTargetEliminations } from './get-target-eliminations.util';

import type { CandidateContext } from '../../@generic/class/candidate-context.class';
import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface';
import type { TechniqueSearchTargetInterface } from '../../@generic/interface/technique-search-target.interface';
import type { CellInterface } from '@suuudokuuu/generator';

export const getChainEndpointEliminations = (
    context: CandidateContext,
    path: CellInterface[],
    value: number,
    target?: TechniqueSearchTargetInterface
): CandidateEliminationInterface[] => {
    const [firstCell] = path;
    const lastCell = path[path.length - 1];

    if (!isDefined(firstCell) || !isDefined(lastCell)) {
        return [];
    }

    if (target && path.some(cell => isSameCell(cell, target.cell))) {
        return [];
    }

    return target ? getTargetEliminations(lastCell, target, value) : getCommonPeerEliminations(context, [firstCell, lastCell], value, path);
};
