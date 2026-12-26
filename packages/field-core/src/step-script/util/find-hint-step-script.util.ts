import { getCellKey } from '@suuudokuuu/generator';
import { CandidateContext, createTechniqueStrategies, findPlacementChain } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { findRevealStepScript } from './find-reveal-step-script.util.ts';
import { techniqueResultToStepScript } from './technique-result-to-step-script.util.ts';

import type { FieldCandidatesType } from '../../@generic/type/field-candidates.type.ts';
import type { StepScriptCandidateInterface } from '../interface/step-script-candidate.interface.ts';
import type { StepScriptInterface } from '../interface/step-script.interface.ts';
import type { Sudoku } from '@suuudokuuu/generator';

const hintEliminationStreakLimit = 6;

export const findHintStepScript = (
    sudoku: Sudoku,
    eliminatedCandidates: FieldCandidatesType = {},
    eliminationStreak = 0
): StepScriptInterface | null => {
    const previousEliminations: StepScriptCandidateInterface[] = sudoku.Field.flat()
        .filter(cell => sudoku.isBlankCell(cell))
        .flatMap(cell =>
            (eliminatedCandidates[getCellKey(cell)] ?? [])
                .filter(value => value !== sudoku.getCorrectValue(cell))
                .map(value => ({ cell, value }))
        );
    const chain = findPlacementChain(
        CandidateContext.fromSudoku(sudoku).withEliminations(previousEliminations),
        createTechniqueStrategies(),
        true
    );

    const [firstResult] = chain;

    if (!isDefined(firstResult)) {
        return findRevealStepScript(sudoku, eliminatedCandidates);
    }

    if (chain.at(-1)?.kind === 'elimination') {
        return eliminationStreak < hintEliminationStreakLimit
            ? techniqueResultToStepScript(firstResult)
            : findRevealStepScript(sudoku, eliminatedCandidates);
    }

    const scripts = chain.map(techniqueResultToStepScript);
    const [firstScript] = scripts;
    const placement = scripts.at(-1)?.placement;

    if (!isDefined(firstScript) || !isDefined(placement)) {
        return null;
    }

    return {
        technique: firstScript.technique,
        patternCells: scripts.flatMap(script => script.patternCells),
        eliminations: scripts.flatMap(script => script.eliminations),
        placement,
        steps: scripts.flatMap(script => script.steps)
    };
};
