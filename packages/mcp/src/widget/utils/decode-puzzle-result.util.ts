import { DifficultyEnum } from '@suuudokuuu/generator';
import { isCompleteValidGrid } from '@suuudokuuu/solver-core';
import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';

import { SITE_ORIGIN } from '../../constants/site.constant.js';

import type { WidgetPuzzleInterface } from '../interfaces/widget-puzzle.interface';

const sharedUrlPrefix = `${SITE_ORIGIN}/shared/`;
const decodeResult = Schema.decodeUnknownOption(
    Schema.Struct({
        structuredContent: Schema.Struct({
            difficulty: Schema.Literals(Object.values(DifficultyEnum)),
            puzzle: Schema.String.check(Schema.isPattern(/^[1-9.]{81}$/u)),
            rating: Schema.Finite,
            playUrl: Schema.String,
            date: Schema.optionalKey(Schema.String)
        }),
        _meta: Schema.Struct({
            solution: Schema.String.check(Schema.isPattern(/^[1-9]{81}$/u))
        })
    })
);

const isTrustedPuzzle = ({
    playUrl,
    puzzle,
    solution
}: Pick<WidgetPuzzleInterface, 'playUrl' | 'puzzle'> & { readonly solution: string }) =>
    playUrl.startsWith(sharedUrlPrefix) &&
    /^_[\w-]+$/u.test(playUrl.slice(sharedUrlPrefix.length)) &&
    Array.from(puzzle).every((clue, index) => clue === '.' || clue === solution[index]) &&
    isCompleteValidGrid(Uint8Array.from(solution, Number));

export const decodePuzzleResult = (result: unknown): Option.Option<WidgetPuzzleInterface> =>
    decodeResult(result).pipe(
        Option.map(({ structuredContent, _meta: { solution } }) => ({ ...structuredContent, solution })),
        Option.filter(isTrustedPuzzle)
    );
