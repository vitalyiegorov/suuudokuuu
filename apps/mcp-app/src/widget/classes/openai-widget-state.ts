import { DifficultyEnum } from '@suuudokuuu/generator';
import { BitmaskSolver } from '@suuudokuuu/solver-bitmask';
import { parseGridString } from '@suuudokuuu/solver-core';
import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';

import { isDefined } from '@rnw-community/shared';

import { isTrustedPlayUrl } from '../utils/is-trusted-play-url.util.ts';
import { preservesGivens } from '../utils/preserves-givens.util.ts';

import type { WidgetGameInterface } from '../interfaces/widget-game.interface.ts';
import type { WidgetProgressInterface } from '../interfaces/widget-progress.interface.ts';
import type { WidgetPuzzleInterface } from '../interfaces/widget-puzzle.interface.ts';

const gridPattern = /^[1-9.]{81}$/u;
const decodeProgress = Schema.decodeUnknownOption(
    Schema.Struct({
        puzzle: Schema.Struct({
            difficulty: Schema.Literals(Object.values(DifficultyEnum)),
            puzzle: Schema.String.check(Schema.isPattern(gridPattern)),
            rating: Schema.Finite,
            playUrl: Schema.String,
            date: Schema.optionalKey(Schema.String)
        }),
        progress: Schema.String.check(Schema.isPattern(gridPattern)),
        candidates: Schema.Record(Schema.String, Schema.Array(Schema.Int)),
        eliminatedCandidates: Schema.Record(Schema.String, Schema.Array(Schema.Int)).pipe(
            Schema.withDecodingDefaultKey(Effect.succeed({}))
        ),
        mistakes: Schema.Int,
        elapsedSeconds: Schema.Int
    })
);

const isTrustedProgress = ({ puzzle, progress }: WidgetProgressInterface): boolean =>
    isTrustedPlayUrl(puzzle.playUrl) &&
    preservesGivens(puzzle.puzzle, progress) &&
    new BitmaskSolver().solve(parseGridString(progress.replaceAll('.', '0'))) !== null;

const canSetWidgetState = (host: object): host is { readonly setWidgetState: (progress: WidgetProgressInterface) => void } =>
    'setWidgetState' in host && typeof host.setWidgetState === 'function';

export class OpenAiWidgetState {
    private readonly host: object | null = 'openai' in window && typeof window.openai === 'object' ? window.openai : null;

    restoreGame(toolPuzzle: WidgetPuzzleInterface | null): WidgetGameInterface | null {
        const savedProgress = this.host !== null && 'widgetState' in this.host ? decodeProgress(this.host.widgetState) : Option.none();

        return Option.match(Option.filter(savedProgress, isTrustedProgress), {
            onNone: () => (isDefined(toolPuzzle) ? { puzzle: toolPuzzle, key: 0 } : null),
            onSome: progress => ({
                puzzle: {
                    ...progress.puzzle,
                    ...(toolPuzzle?.puzzle === progress.puzzle.puzzle &&
                        isDefined(toolPuzzle.solution) && { solution: toolPuzzle.solution })
                },
                progress,
                key: 0
            })
        });
    }

    write(progress: WidgetProgressInterface): void {
        if (this.host !== null && canSetWidgetState(this.host)) {
            this.host.setWidgetState(progress);
        }
    }
}
