import { describe, expect, it } from 'bun:test';

import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum, TechniqueManager, createTechniqueStrategies } from '@suuudokuuu/techniques';
import { assert } from 'chai';

import { isDefined } from '@rnw-community/shared';

import { StepScriptStepKindEnum } from '../../src/step-script/enum/step-script-step-kind.enum';
import { techniqueResultToStepScript } from '../../src/step-script/util/technique-result-to-step-script.util';

import type { TechniqueResultInterface } from '@suuudokuuu/techniques';

const hiddenSingleBoard = [
    '.3.678912',
    '672.95348',
    '1983425.7',
    '8597.142.',
    '.268537.1',
    '7.3924856',
    '961537284',
    '287419635',
    '34.286179'
];

const nakedPairBoard = [
    '.34.7.91.',
    '672195348',
    '.9.34.567',
    '859761423',
    '426.5379.',
    '713924856',
    '961537284',
    '287419635',
    '345286179'
];

const pointingPairBoard = [
    '534678912',
    '672195348',
    '.9834.567',
    '85.761423',
    '42685379.',
    '..392485.',
    '961537284',
    '2.7419635',
    '3.5286179'
];

const hiddenPairBoard = [
    '.691.7..8',
    '..2.8...6',
    '.8....1..',
    '...7...32',
    '.9...8...',
    '..63..8..',
    '.7...4...',
    '....5..4.',
    '5...76...'
];

const hiddenTripleBoard = [
    '..34..67.',
    '5.....34.',
    '74.......',
    '6..3....7',
    '.87.....4',
    '...7....1',
    '2..6...5.',
    '....98...',
    '....41...'
];

const aicLoopBoard = '..31...5..4...5...75.2....13..5..71..8..6............9.....4..6.2..5.9..9..7...8.';

const findResult = (board: string[], technique: SolutionTechniqueEnum): TechniqueResultInterface => {
    const sudoku = Sudoku.fromStrings(defaultSudokuConfig, ...board);
    const strategies = createTechniqueStrategies().filter(strategy => strategy.technique === technique);
    const result = new TechniqueManager(sudoku, strategies).findNextStep();

    if (result === null) {
        throw new Error('Expected the narrowed registry to find a technique result');
    }

    return result;
};

describe('techniqueResultToStepScript', () => {
    it('maps a placement technique into reveal and place steps that highlight the blocking cells and reveal the value only on the target', () => {
        expect.assertions(8);

        const result = findResult(hiddenSingleBoard, SolutionTechniqueEnum.HiddenSingle);
        const script = techniqueResultToStepScript(result);
        const [revealStep, placeStep] = script.steps;
        assert(isDefined(revealStep) && isDefined(placeStep));

        expect(script.technique).toBe(SolutionTechniqueEnum.HiddenSingle);
        expect(script.steps.map(step => step.kind)).toEqual([StepScriptStepKindEnum.RevealCandidates, StepScriptStepKindEnum.PlaceValue]);
        expect(script.eliminations).toEqual([]);
        expect(script.placement).toEqual({ cell: result.cell, value: result.value });
        expect(script.patternCells).toEqual(result.reasonCells);
        expect(result.blockingCells).not.toHaveLength(0);
        expect(revealStep).toEqual<unknown>({
            kind: StepScriptStepKindEnum.RevealCandidates,
            patternCells: result.blockingCells,
            candidates: [{ cell: result.cell, value: result.value }],
            narration: {
                technique: SolutionTechniqueEnum.HiddenSingle,
                cells: result.reasonCells,
                values: [result.value],
                placement: { cell: result.cell, value: result.value }
            }
        });
        expect(placeStep.narration.cells).toEqual([result.cell]);
    });

    it('carries a structured narration payload instead of prose', () => {
        expect.assertions(2);

        const result = findResult(hiddenSingleBoard, SolutionTechniqueEnum.HiddenSingle);
        const [revealStep] = techniqueResultToStepScript(result).steps;
        assert(isDefined(revealStep));

        expect(revealStep.narration).toEqual({
            technique: SolutionTechniqueEnum.HiddenSingle,
            cells: result.reasonCells,
            values: [result.value],
            placement: { cell: result.cell, value: result.value }
        });
        expect(revealStep.kind).toBe(StepScriptStepKindEnum.RevealCandidates);
    });

    it('maps an elimination technique into reveal and strike steps without a placement', () => {
        expect.assertions(4);

        const result = findResult(nakedPairBoard, SolutionTechniqueEnum.NakedPair);
        const script = techniqueResultToStepScript(result);

        expect(script.technique).toBe(SolutionTechniqueEnum.NakedPair);
        expect(script.steps.map(step => step.kind)).toEqual([
            StepScriptStepKindEnum.RevealCandidates,
            StepScriptStepKindEnum.StrikeCandidates
        ]);
        expect(script.placement).toBeUndefined();
        expect(script.eliminations).toEqual(result.eliminations.map(elimination => ({ cell: elimination.cell, value: elimination.value })));
    });

    it('reveals the pattern values on the pattern cells of an elimination technique', () => {
        expect.assertions(3);

        const result = findResult(pointingPairBoard, SolutionTechniqueEnum.PointingPair);
        const script = techniqueResultToStepScript(result);
        const [revealStep, strikeStep] = script.steps;
        assert(isDefined(revealStep) && isDefined(strikeStep));

        expect(script.technique).toBe(SolutionTechniqueEnum.PointingPair);
        expect(revealStep).toEqual({
            kind: StepScriptStepKindEnum.RevealCandidates,
            patternCells: result.reasonCells,
            candidates: result.reasonCells.map(cell => ({ cell, value: result.value })),
            narration: { technique: SolutionTechniqueEnum.PointingPair, cells: result.reasonCells, values: [result.value] }
        });
        expect(strikeStep.narration.cells).toEqual(result.eliminations.map(elimination => elimination.cell));
    });

    it('reveals the subset digits instead of the eliminated digits for a hidden subset', () => {
        expect.assertions(3);

        const result = findResult(hiddenPairBoard, SolutionTechniqueEnum.HiddenPair);
        const [revealStep] = techniqueResultToStepScript(result).steps;
        assert(isDefined(revealStep));
        const eliminatedValues = new Set(result.eliminations.map(elimination => elimination.value));

        expect(revealStep.narration.values).toHaveLength(2);
        expect(revealStep.narration.values).toEqual([...revealStep.narration.values].sort((left, right) => left - right));
        expect(revealStep.narration.values.some(value => eliminatedValues.has(value))).toBe(false);
    });

    it('reveals on each hidden subset cell only the subset digits that cell still holds', () => {
        expect.assertions(2);

        const result = findResult(hiddenTripleBoard, SolutionTechniqueEnum.HiddenTriple);
        const [revealStep] = techniqueResultToStepScript(result).steps;
        assert(isDefined(revealStep));
        const revealedByCell =
            revealStep.kind === StepScriptStepKindEnum.RevealCandidates
                ? revealStep.candidates.map(({ cell, value }) => `${cell.y}-${cell.x}=${value}`)
                : [];

        expect(revealStep.narration.values).toEqual([1, 8, 9]);
        expect(revealedByCell).toEqual(['1-3=1', '1-3=8', '1-3=9', '2-3=1', '2-3=8', '2-3=9', '4-3=1', '4-3=9']);
    });

    it('reveals the chain candidates instead of painting the eliminated digits into every chain cell', () => {
        expect.assertions(4);

        const { steps } = new TechniqueManager(Sudoku.fromString(aicLoopBoard, defaultSudokuConfig)).solveLogically();
        const result = steps.find(
            step => step.technique === SolutionTechniqueEnum.AIC && step.chain?.[0]?.value !== step.chain?.at(-1)?.value
        );
        const revealStep = isDefined(result)
            ? techniqueResultToStepScript(result).steps.find(step => step.kind === StepScriptStepKindEnum.RevealCandidates)
            : undefined;
        const describeCandidates = (candidates: readonly { cell: { y: number; x: number }; value: number }[] = []): string[] =>
            candidates.map(({ cell, value }) => `r${cell.y + 1}c${cell.x + 1}=${value}`);
        const revealedCandidates = revealStep?.kind === StepScriptStepKindEnum.RevealCandidates ? revealStep.candidates : [];

        expect(describeCandidates(result?.eliminations)).toEqual(['r5c6=2', 'r5c6=3', 'r5c6=9']);
        expect(describeCandidates(revealedCandidates)).toEqual(['r5c6=7', 'r5c3=7', 'r6c2=7', 'r6c2=1', 'r6c5=1', 'r5c6=1']);
        expect(revealStep?.narration.values).toEqual([1, 7]);
        expect(revealStep?.patternCells).toEqual(result?.reasonCells);
    });

    it('keeps a guess result playable as a placement script', () => {
        expect.assertions(2);

        const result = findResult(hiddenSingleBoard, SolutionTechniqueEnum.Guess);
        const script = techniqueResultToStepScript(result);

        expect(script.technique).toBe(SolutionTechniqueEnum.Guess);
        expect(script.placement).toEqual({ cell: result.cell, value: result.value });
    });
});
