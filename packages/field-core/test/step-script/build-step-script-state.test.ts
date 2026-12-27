import { describe, expect, it } from 'bun:test';

import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { HintLevelEnum } from '../../src/step-script/enum/hint-level.enum.ts';
import { StepScriptStepKindEnum } from '../../src/step-script/enum/step-script-step-kind.enum.ts';
import { buildStepScriptState } from '../../src/step-script/util/build-step-script-state.util.ts';

import type { StepScriptInterface } from '../../src/step-script/interface/step-script.interface.ts';

const createCell = (y: number, x: number, value = 0) => ({ x, y, value, group: Math.floor(y / 3) * 3 + Math.floor(x / 3) });

const patternCells = [createCell(0, 0), createCell(0, 1)];
const eliminationCell = createCell(0, 4);
const placementCell = createCell(2, 2);
const narration = {
    technique: SolutionTechniqueEnum.NakedPair,
    cells: patternCells,
    values: [3, 7],
    unitCells: Array.from({ length: 9 }, (_, x) => createCell(0, x))
};

const nakedPairScript: StepScriptInterface = {
    technique: SolutionTechniqueEnum.NakedPair,
    patternCells,
    eliminations: [{ cell: eliminationCell, value: 3 }],
    placement: { cell: placementCell, value: 5 },
    steps: [
        {
            kind: StepScriptStepKindEnum.RevealCandidates,
            patternCells,
            candidates: [...patternCells.map(cell => ({ cell, value: 3 })), ...patternCells.map(cell => ({ cell, value: 7 }))],
            narration
        },
        { kind: StepScriptStepKindEnum.StrikeCandidates, eliminations: [{ cell: eliminationCell, value: 3 }], narration },
        {
            kind: StepScriptStepKindEnum.PlaceValue,
            placement: { cell: placementCell, value: 5 },
            narration: { ...narration, placement: { cell: placementCell, value: 5 } }
        }
    ]
};

describe('buildStepScriptState', () => {
    it('returns an empty state without a script', () => {
        expect.assertions(5);

        const stepState = buildStepScriptState(null, 0);

        expect(stepState.patternCellKeys.size).toBe(0);
        expect(stepState.targetCellKey).toBeNull();
        expect(stepState.revealedCandidates.size).toBe(0);
        expect(stepState.eliminatedCandidates.size).toBe(0);
        expect(stepState.placedValues.size).toBe(0);
    });

    it('exposes the pattern from the reveal step and the target only from the placement step', () => {
        expect.assertions(4);

        const stepState = buildStepScriptState(nakedPairScript, 0);

        expect(stepState.targetCellKey).toBeNull();
        expect(buildStepScriptState(nakedPairScript, 2).targetCellKey).toBe('2-2');
        expect([...stepState.patternCellKeys]).toEqual(['0-0', '0-1']);
        expect(stepState.revealedCandidates.get('0-0')).toEqual([3, 7]);
    });

    it('reveals candidates once the reveal step is reached', () => {
        expect.assertions(3);

        const stepState = buildStepScriptState(nakedPairScript, 0);

        expect(stepState.revealedCandidates.get('0-0')).toEqual([3, 7]);
        expect(stepState.revealedCandidates.get('0-1')).toEqual([3, 7]);
        expect(stepState.eliminatedCandidates.size).toBe(0);
    });

    it('accumulates eliminations and placements up to the current step', () => {
        expect.assertions(2);

        const stepState = buildStepScriptState(nakedPairScript, 2);

        expect(stepState.eliminatedCandidates.get('0-4')).toEqual([3]);
        expect(stepState.placedValues.get('2-2')).toBe(5);
    });

    it('hides later steps while the player is rewound', () => {
        expect.assertions(3);

        const stepState = buildStepScriptState(nakedPairScript, 0);

        expect(stepState.eliminatedCandidates.size).toBe(0);
        expect(stepState.placedValues.size).toBe(0);
        expect(stepState.revealedCandidates.get('0-0')).toEqual([3, 7]);
    });

    it('lists the cells whose candidates the current page refers to, with the whole region of a subset', () => {
        expect.assertions(5);

        const rowCellKeys = new Set(Array.from({ length: 9 }, (_, x) => `0-${x}`));

        expect(buildStepScriptState(nakedPairScript, 0, HintLevelEnum.TECHNIQUE).candidateCellKeys).toEqual(rowCellKeys);
        expect(buildStepScriptState(nakedPairScript, 0, HintLevelEnum.PATTERN).candidateCellKeys).toEqual(rowCellKeys);
        expect(buildStepScriptState(nakedPairScript, 1).candidateCellKeys).toEqual(rowCellKeys);
        expect(buildStepScriptState(nakedPairScript, 2).candidateCellKeys.has('2-2')).toBe(true);
        expect(
            buildStepScriptState(
                {
                    ...nakedPairScript,
                    technique: SolutionTechniqueEnum.XWing,
                    steps: nakedPairScript.steps.map(step => ({
                        ...step,
                        narration: { cells: step.narration.cells, values: step.narration.values, technique: SolutionTechniqueEnum.XWing }
                    }))
                },
                1
            ).candidateCellKeys
        ).toEqual(new Set(['0-0', '0-1', '0-4']));
    });

    it('reports no target cell for an elimination-only script', () => {
        expect.assertions(1);

        const eliminationOnlyScript: StepScriptInterface = {
            technique: SolutionTechniqueEnum.NakedPair,
            patternCells,
            eliminations: nakedPairScript.eliminations,
            steps: nakedPairScript.steps.slice(0, 2)
        };

        expect(buildStepScriptState(eliminationOnlyScript, 1).targetCellKey).toBeNull();
    });

    it('accumulates distinct elimination values per cell across multiple strike steps', () => {
        expect.assertions(1);

        const multiStrikeScript: StepScriptInterface = {
            technique: SolutionTechniqueEnum.NakedPair,
            patternCells,
            eliminations: [
                { cell: eliminationCell, value: 3 },
                { cell: eliminationCell, value: 7 }
            ],
            steps: [
                { kind: StepScriptStepKindEnum.StrikeCandidates, eliminations: [{ cell: eliminationCell, value: 7 }], narration },
                { kind: StepScriptStepKindEnum.StrikeCandidates, eliminations: [{ cell: eliminationCell, value: 3 }], narration }
            ]
        };

        expect(buildStepScriptState(multiStrikeScript, 1).eliminatedCandidates.get('0-4')).toEqual([3, 7]);
    });

    it('tints only the current deduction of a merged hint chain', () => {
        expect.assertions(4);

        const singleCells = [placementCell, createCell(2, 0), createCell(2, 1)];
        const mergedScript: StepScriptInterface = {
            ...nakedPairScript,
            steps: [
                ...nakedPairScript.steps.slice(0, 2),
                {
                    kind: StepScriptStepKindEnum.RevealCandidates,
                    patternCells: singleCells,
                    candidates: [{ cell: placementCell, value: 5 }],
                    narration: { technique: SolutionTechniqueEnum.HiddenSingle, cells: singleCells, values: [5] }
                },
                ...nakedPairScript.steps.slice(2, 3)
            ]
        };
        const stepState = buildStepScriptState(mergedScript, 3);

        expect([...stepState.patternCellKeys]).toEqual(['2-2', '2-0', '2-1']);
        expect([...stepState.revealedCandidates.keys()]).toEqual(['2-2']);
        expect(stepState.eliminatedCandidates.get('0-4')).toEqual([3]);
        expect(stepState.targetCellKey).toBe('2-2');
    });
});
