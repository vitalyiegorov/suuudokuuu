import { getCellKey, getFieldCell } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { techniqueResultToStepScript } from './technique-result-to-step-script.util.ts';

import type { FieldCandidatesType } from '../../@generic/type/field-candidates.type.ts';
import type { StepScriptInterface } from '../interface/step-script.interface.ts';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';

export const findRevealStepScript = (
    sudoku: Sudoku,
    eliminatedCandidates: FieldCandidatesType = {},
    targetCell?: CellInterface
): StepScriptInterface | null => {
    const blankCells = sudoku.Field.flat().filter(cell => sudoku.isBlankCell(cell));
    const getCandidateCount = (cell: CellInterface): number =>
        sudoku.getCellCandidates(cell).filter(value => !(eliminatedCandidates[getCellKey(cell)] ?? []).includes(value)).length;
    const getBlankPeerCount = (cell: CellInterface): number =>
        blankCells.filter(peer => peer.x === cell.x || peer.y === cell.y || peer.group === cell.group).length;
    const fewestCandidates = Math.min(...blankCells.map(getCandidateCount));
    const constrainedCells = blankCells.filter(cell => getCandidateCount(cell) === fewestCandidates);

    constrainedCells.sort((firstCell, secondCell) => getBlankPeerCount(secondCell) - getBlankPeerCount(firstCell));

    const [mostConstrainedCell] = constrainedCells;
    const revealCell = sudoku.isBlankCell(targetCell) ? getFieldCell(sudoku.Field, targetCell) : mostConstrainedCell;

    return isDefined(revealCell)
        ? techniqueResultToStepScript({
              technique: SolutionTechniqueEnum.Guess,
              cell: revealCell,
              value: sudoku.getCorrectValue(revealCell),
              kind: 'guess',
              eliminations: [],
              reasonCells: [revealCell]
          })
        : null;
};
