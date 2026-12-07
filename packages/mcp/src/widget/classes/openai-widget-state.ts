import { DifficultyEnum } from '@suuudokuuu/generator';
import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';

import type { WidgetProgressInterface } from '../interfaces/widget-progress.interface';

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

const canSetWidgetState = (host: object): host is { readonly setWidgetState: (progress: WidgetProgressInterface) => void } =>
    'setWidgetState' in host && typeof host.setWidgetState === 'function';

export class OpenAiWidgetState {
    private readonly host: object | null = 'openai' in window && typeof window.openai === 'object' ? window.openai : null;

    read(): Option.Option<WidgetProgressInterface> {
        return this.host !== null && 'widgetState' in this.host ? decodeProgress(this.host.widgetState) : Option.none();
    }

    write(progress: WidgetProgressInterface): void {
        if (this.host !== null && canSetWidgetState(this.host)) {
            this.host.setWidgetState(progress);
        }
    }
}
