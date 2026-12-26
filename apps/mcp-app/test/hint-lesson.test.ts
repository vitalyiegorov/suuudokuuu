import { expect } from 'bun:test';

import { it } from '@effect/vitest';
import { FieldEngine, HintRegionKindEnum, StepScriptStepKindEnum, findHintStepScript, getCellKey } from '@suuudokuuu/field-core';
import { DifficultyEnum, getFieldCell } from '@suuudokuuu/generator';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import * as Effect from 'effect/Effect';

import { getHintLesson } from '../src/widget/utils/get-hint-lesson.util';

import type { HintPageInterface } from '../src/widget/interfaces/hint-page.interface';

const pointingPairPuzzle = '.3.1.......17..63.5..623..1...2...13..38.1..61..3.48..357986142894512367.1.437.8.';
const forbiddenCopy = ['blockers'];

const assertPageCopy = (pages: readonly HintPageInterface[]) => {
    for (const page of pages) {
        expect(Object.keys(page).filter(key => /text/iu.test(key))).toStrictEqual(['text']);
        expect(page.text).toMatch(/\b(?:rows?|columns?|box(?:es)?) [1-9]/u);
        expect(page.announcement).toContain(page.text);
        for (const word of forbiddenCopy) {
            expect(page.text.toLowerCase()).not.toContain(word);
        }
    }
};

it.effect('shows every ruled-out cell and previews the hidden single', () =>
    Effect.sync(() => {
        const engine = new FieldEngine({
            sudokuString: '.4..19.......4.....9758....3..1...4......62.3..42..95...3...5.4.......182.....37.',
            difficulty: DifficultyEnum.Hard
        });
        const pages = getHintLesson(findHintStepScript(engine.Sudoku), engine.Sudoku, {});
        const [evidence = expect.unreachable(), reveal = expect.unreachable()] = pages;

        assertPageCopy(pages);
        expect(evidence.text).toBe('The 4s in rows 1, 6 and 7 and boxes 1 and 4 rule out the rest of column 1.');
        expect(evidence.announcement).toBe(
            `${evidence.text} Crossed cells are row 1 column 1, row 2 column 1, row 3 column 1, row 5 column 1, row 6 column 1, row 7 column 1.`
        );
        expect([...evidence.stepState.eliminatedCandidates]).toStrictEqual(
            ['0-0', '1-0', '2-0', '4-0', '5-0', '6-0'].map(key => [key, [4]])
        );
        expect([...evidence.stepState.patternCellKeys].sort()).toStrictEqual(['0-1', '5-2', '6-8']);
        expect(evidence.previewTarget?.y).toBe(7);
        expect(evidence.target).toBeUndefined();
        expect(reveal.stepState.eliminatedCandidates).toStrictEqual(evidence.stepState.eliminatedCandidates);
        expect(reveal.text).toBe("So column 1's 4 can only go here.");
        expect(reveal.announcement).toBe("So column 1's 4 can only go here. The surviving cell is row 8 column 1.");
        expect(reveal.target?.y).toBe(7);
    })
);

it.effect('marks row and column witnesses when each is outside the outlined box', () =>
    Effect.sync(() => {
        const engine = new FieldEngine({
            sudokuString: '.4..19....3..4.1..19758.4..32.1...4....4.62.3..42..951..3..15.44......182....437.',
            difficulty: DifficultyEnum.Hard
        });
        const [evidence = expect.unreachable()] = getHintLesson(findHintStepScript(engine.Sudoku), engine.Sudoku, {});

        assertPageCopy([evidence]);
        expect(evidence.text).toMatch(/^The 2s in (?:row|column) [1-9] and (?:row|column) [1-9] rule out the rest of box [1-9]\.$/u);
        expect([...evidence.stepState.patternCellKeys]).toHaveLength(2);
    })
);

it.effect('explains why the 4s in box 6 point into column 7 before showing the eliminations', () =>
    Effect.sync(() => {
        const engine = new FieldEngine({
            sudokuString: pointingPairPuzzle,
            difficulty: DifficultyEnum.Hard
        });
        const script = findHintStepScript(engine.Sudoku);
        expect(script?.technique).toBe(SolutionTechniqueEnum.PointingPair);
        const pages = getHintLesson(script, engine.Sudoku, {});
        const [evidence = expect.unreachable(), reveal = expect.unreachable()] = pages;

        expect(pages).toHaveLength(2);
        assertPageCopy(pages);
        expect(engine.getSnapshot().candidates).toStrictEqual({});
        expect(evidence.region).toStrictEqual({ kind: HintRegionKindEnum.BOX, number: 6 });
        expect(evidence.text).toBe('In box 6, the 4 must go in column 7.');
        expect(evidence.stepState.targetCellKey).toBeNull();
        expect([...evidence.stepState.revealedCandidates]).toStrictEqual([
            ['3-6', [4]],
            ['4-6', [4]]
        ]);
        expect([...evidence.stepState.eliminatedCandidates]).toStrictEqual(['4-7', '5-7', '5-8'].map(key => [key, [4]]));
        expect([...evidence.stepState.patternCellKeys].sort()).toStrictEqual(['3-6', '4-6', '5-5', '6-7']);
        expect(reveal.target).toBeDefined();
        expect(reveal.region).toStrictEqual({ kind: HintRegionKindEnum.ROW, number: 3 });
        expect(reveal.text).toBe("So row 3's 4 can't be in column 7. Only this cell is left.");
        expect(evidence.announcement).not.toContain('The surviving cell');
        const eliminatedPairs = [...reveal.announcement.matchAll(/([1-9]) at row ([1-9]) column ([1-9])/gu)];
        expect(eliminatedPairs.length).toBeGreaterThan(0);
        expect(eliminatedPairs).toHaveLength(script?.eliminations.length ?? 0);
        for (const [, value, row, column] of eliminatedPairs) {
            const cell = getFieldCell(engine.Sudoku.Field, { x: Number(column) - 1, y: Number(row) - 1 });
            expect(reveal.stepState.eliminatedCandidates.get(getCellKey(cell)) ?? []).toContain(Number(value));
        }
    })
);

it.effect('shows the struck candidates and the target without extra blocker marks on the pointing-pair reveal', () =>
    Effect.sync(() => {
        const engine = new FieldEngine({
            sudokuString: pointingPairPuzzle,
            difficulty: DifficultyEnum.Hard
        });
        const [, reveal = expect.unreachable()] = getHintLesson(findHintStepScript(engine.Sudoku), engine.Sudoku, {});
        expect(reveal.stepState.targetCellKey).toBe('2-1');
        expect(reveal.stepState.eliminatedCandidates.get('0-6') ?? []).toStrictEqual([4]);
        expect(reveal.stepState.eliminatedCandidates.get('2-6') ?? []).toStrictEqual([4]);
        expect(reveal.stepState.patternCellKeys.size).toBe(0);
    })
);

it.effect('draws and announces only the current deduction’s eliminations in a compound hint', () =>
    Effect.sync(() => {
        const engine = new FieldEngine({
            sudokuString: '.....3...9....6......4...371..2..8..........5.8453.......3..67..27...........891.',
            difficulty: DifficultyEnum.Hard
        });
        const script = findHintStepScript(engine.Sudoku);
        const strikes = script?.steps.filter(step => step.kind === StepScriptStepKindEnum.StrikeCandidates) ?? [];
        const pages = getHintLesson(script, engine.Sudoku, {});

        expect(strikes).toHaveLength(2);
        expect(pages).toHaveLength(4);
        assertPageCopy(pages);
        for (const { eliminations } of strikes) {
            const announced = eliminations.map(({ cell, value }) => `${value} at row ${cell.y + 1} column ${cell.x + 1}`);
            const page =
                pages.find(candidate => candidate.announcement.includes(`Cross out ${announced.join(', ')}.`)) ??
                expect.unreachable('Expected a page for each strike');
            const marked = [...page.stepState.eliminatedCandidates].flatMap(([key, values]) => values.map(value => `${key}=${value}`));

            const expected = eliminations.map(({ cell, value }) => `${getCellKey(cell)}=${value}`);
            marked.sort();
            expected.sort();
            expect(marked).toStrictEqual(expected);
        }
    })
);

it.effect('keeps a forcing-chain witness, crossed candidates and the placement within three pages', () =>
    Effect.sync(() => {
        const engine = new FieldEngine({
            sudokuString: '.62....4545.6...12.13245....2.153.6464...253113546....571384...3947261582865..473',
            difficulty: DifficultyEnum.Hard
        });
        const script = findHintStepScript(engine.Sudoku);
        const pages = getHintLesson(script, engine.Sudoku, {});

        expect(script?.technique).toBe(SolutionTechniqueEnum.NishioForcingChain);
        expect(pages).toHaveLength(3);
        expect(pages[0]?.stepState.explanation).toBeDefined();
        expect(pages[1]).toBeDefined();
        expect(pages[1]?.stepState.eliminatedCandidates.size).toBeGreaterThan(0);
        expect(pages[2]?.target).toBeDefined();
        assertPageCopy(pages);
        expect(pages[0]?.text).toBe('Trying 8 in row 1 column 4 gives row 4 column 7 two digits.');
        expect(pages[1]?.text).toBe('The conflict rules out 8 in row 1 column 4.');
        expect(pages[2]?.text).toBe("The crossed digits leave column 4's 8 here.");
    })
);

it.effect('shows both forcing witnesses in script order with their own overlays', () =>
    Effect.sync(() => {
        const eliminatedCandidates = { '0-6': [4], '1-6': [4], '8-6': [4, 3], '3-6': [3], '5-6': [3], '2-8': [7], '8-7': [6, 9] };
        const engine = new FieldEngine({
            sudokuString: '.17.2..455.4....12.231457..1724.3.563..25.471.45..1...4.1.3.5..23.5..1..75.81....',
            difficulty: DifficultyEnum.Hell,
            eliminatedCandidates
        });
        const script = findHintStepScript(engine.Sudoku, eliminatedCandidates);
        const witnesses = script?.steps.filter(step => step.kind === StepScriptStepKindEnum.SHOW_BRANCH) ?? [];
        const pages = getHintLesson(script, engine.Sudoku, eliminatedCandidates);

        expect(witnesses).toHaveLength(2);
        expect(pages.flatMap(page => page.stepState.explanation ?? [])).toStrictEqual(witnesses);
        expect(pages[0]?.text).toBe('Trying 8 in row 2 column 2 leaves no place for 8 in row 5.');
        expect(pages[1]?.text).toBe('The conflict rules out 8 in row 2 column 2.');
        expect(pages[4]?.text).toBe('Trying 6 in row 6 column 1 gives row 7 column 4 two digits.');
        expect(pages[5]?.text).toBe('The conflict rules out 6 in row 6 column 1.');
    })
);

it.effect('names a column X-Wing and the struck digit without attributing it to a pattern row', () =>
    Effect.sync(() => {
        const engine = new FieldEngine({
            sudokuString: '867945123913682745452317....294.35811358.9..4.48.51.3.376198452594..6.1.2815.4..6',
            difficulty: DifficultyEnum.Hard
        });
        const script = findHintStepScript(engine.Sudoku);
        const [deduction = expect.unreachable()] = getHintLesson(script, engine.Sudoku, {});

        expect(script?.technique).toBe(SolutionTechniqueEnum.XWing);
        expect(deduction.text).toBe('X-Wing rules out 7 in the crossed spots.');
        expect(deduction.announcement).toBe(`${deduction.text} Cross out 7 at row 4 column 5, 7 at row 8 column 5.`);
    })
);
