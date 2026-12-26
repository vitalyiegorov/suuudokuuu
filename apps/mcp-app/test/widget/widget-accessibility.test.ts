import { expect } from 'bun:test';

import { it } from '@effect/vitest';
import { App } from '@modelcontextprotocol/ext-apps';
import { FieldEngine, findHintStepScript } from '@suuudokuuu/field-core';
import { DifficultyEnum, getFieldCell } from '@suuudokuuu/generator';
import * as Effect from 'effect/Effect';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { emptyFn } from '@rnw-community/shared';

import { GameBoard } from '../../src/widget/component/game-board.component.tsx';
import { GameKeypad } from '../../src/widget/component/game-keypad.component.tsx';
import { SolvedPanel } from '../../src/widget/component/solved-panel.component.tsx';
import { getHintLesson } from '../../src/widget/util/get-hint-lesson.util.ts';

const puzzle = '.4..19.......4.....9758....3..1...4......62.3..42..95...3...5.4.......182.....37.';

it.effect('labels a hint placement with the digit it displays', () =>
    Effect.sync(() => {
        const engine = new FieldEngine({ sudokuString: puzzle, difficulty: DifficultyEnum.Hard });
        const hintPages = getHintLesson(findHintStepScript(engine.Sudoku), engine.Sudoku, {});
        const boardProps = { engine, originalPuzzle: puzzle, hintPages, onDigit: emptyFn };
        expect(renderToStaticMarkup(createElement(GameBoard, { ...boardProps, hintPageIndex: 0 }))).toContain('aria-label="R8C1, empty"');
        expect(renderToStaticMarkup(createElement(GameBoard, { ...boardProps, hintPageIndex: 1 }))).toContain('aria-label="R8C1, 4"');
        expect(engine.getSnapshot().sudokuString).toBe(puzzle);
    })
);

it.effect('exposes pressed states for notes and omits them for digit entry', () =>
    Effect.sync(() => {
        const engine = new FieldEngine({ sudokuString: puzzle, difficulty: DifficultyEnum.Hard });
        const cell = getFieldCell(engine.getSnapshot().field, { x: 0, y: 0 });
        engine.selectCell(cell);
        engine.toggleInputMode();
        engine.inputValue(1);
        const keypad = createElement(GameKeypad, { engine, onDigit: emptyFn });
        const notes = renderToStaticMarkup(keypad);

        expect(notes).toMatch(/<button[^>]*aria-label="Note 1"[^>]*aria-pressed="true"/u);
        expect(notes).toMatch(/<button[^>]*aria-label="Note 2"[^>]*aria-pressed="false"/u);

        engine.toggleInputMode();
        const digits = renderToStaticMarkup(keypad);
        expect(digits).toContain('aria-label="Enter 1"');
        expect(digits).not.toContain('aria-pressed');
    })
);

it.effect('disables the solved panel’s New puzzle action during a load', () =>
    Effect.sync(() => {
        const panelProps = {
            app: new App({ name: 'Suuudokuuu', version: '1.0.0' }),
            puzzle: { difficulty: DifficultyEnum.Hard, rating: 3.2 },
            elapsedSeconds: 100,
            mistakes: 0,
            onNewPuzzle: emptyFn
        };
        const pending = renderToStaticMarkup(createElement(SolvedPanel, { ...panelProps, isPending: true }));
        const ready = renderToStaticMarkup(createElement(SolvedPanel, { ...panelProps, isPending: false }));

        expect(pending).toMatch(/<button[^>]*disabled=""[^>]*>New puzzle<\/button>/u);
        expect(ready).toMatch(/<button[^>]*>New puzzle<\/button>/u);
        expect(ready).not.toContain('disabled');
        expect(ready).toContain('<p aria-live="polite" class="solved-panel__share-error"></p>');
    })
);
