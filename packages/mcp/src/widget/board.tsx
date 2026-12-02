import '@suuudokuuu/field-dom/styles.css';
import './board.css';
import { App } from '@modelcontextprotocol/ext-apps';
import { FieldEngine } from '@suuudokuuu/field-core';
import { getGivenCellKeys } from '@suuudokuuu/field-dom';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { isCompleteValidGrid } from '@suuudokuuu/solver-core';
import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';
import { createRoot } from 'react-dom/client';

import { isDefined } from '@rnw-community/shared';

import { SITE_ORIGIN } from '../constants/site.constant.js';

import { SudokuBoard } from './components/sudoku-board/sudoku-board.js';

import type { McpUiHostContext } from '@modelcontextprotocol/ext-apps';

const sharedUrlPrefix = `${SITE_ORIGIN}/shared/`;
const decodeBoard = Schema.decodeUnknownOption(
    Schema.Struct({
        structuredContent: Schema.Struct({
            difficulty: Schema.Literals(Object.values(DifficultyEnum)),
            puzzle: Schema.String.check(Schema.isPattern(/^[1-9.]{81}$/u)),
            playUrl: Schema.String
        }),
        _meta: Schema.Struct({
            solution: Schema.String.check(Schema.isPattern(/^[1-9]{81}$/u))
        })
    })
);

const applyTheme = (context?: McpUiHostContext) => {
    if (isDefined(context?.theme)) {
        document.documentElement.dataset['theme'] = context.theme;
    }
};

const container = document.getElementById('board');

if (isDefined(container)) {
    const root = createRoot(container);
    const app = new App({ name: 'Suuudokuuu', version: '1' });

    const puzzleError = <p role="status">This puzzle could not load. Request a new Sudoku to try again.</p>;

    root.render(<p role="status">Loading Sudoku…</p>);

    app.addEventListener('toolresult', result => {
        const board = decodeBoard(result);
        if (Option.isNone(board)) {
            root.render(puzzleError);

            return;
        }

        const {
            structuredContent: { difficulty, puzzle, playUrl },
            _meta: { solution }
        } = board.value;
        const isSafeUrl = playUrl.startsWith(sharedUrlPrefix) && /^_[\w-]+$/u.test(playUrl.slice(sharedUrlPrefix.length));
        const matchesSolution = Array.from(puzzle).every((clue, index) => clue === '.' || clue === solution[index]);
        if (!isSafeUrl || !matchesSolution || !isCompleteValidGrid(Uint8Array.from(solution, Number))) {
            root.render(puzzleError);

            return;
        }

        const engine = new FieldEngine({ sudokuString: puzzle, solutionString: solution, difficulty });

        root.render(<SudokuBoard app={app} engine={engine} givenCellKeys={getGivenCellKeys(puzzle)} playUrl={playUrl} />);
    });

    app.addEventListener('hostcontextchanged', applyTheme);
    app.connect()
        .then(() => void applyTheme(app.getHostContext()))
        .catch(() => void root.render(<p role="status">The Sudoku board could not connect. Reopen the puzzle to try again.</p>));
}
