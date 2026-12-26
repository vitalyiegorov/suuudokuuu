import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as SqlClient from 'effect/sql/SqlClient';

import { CustomThemeRepository } from '../repository/custom-theme.repository';

import type { CustomThemeType } from '../type/custom-theme.type';

export class CustomThemeService extends Context.Service<CustomThemeService>()('@suuudokuuu/progress/CustomThemeService', {
    make: Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        const customThemeRepository = yield* CustomThemeRepository;

        return {
            findAll: customThemeRepository.findAll,
            upsert: customThemeRepository.upsert,
            remove: customThemeRepository.remove,
            merge: Effect.fn('CustomThemeService.merge')(
                function* (themes: readonly CustomThemeType[]) {
                    const localThemes = new Map((yield* customThemeRepository.findAll).map(theme => [theme.id, theme]));

                    yield* Effect.forEach(
                        themes.filter(theme => theme.updatedAt > (localThemes.get(theme.id)?.updatedAt ?? -1)),
                        theme => customThemeRepository.upsert(theme),
                        { discard: true }
                    );
                },
                sql.withTransaction,
                Effect.orDie
            )
        };
    })
}) {
    static readonly layer = Layer.effect(CustomThemeService, CustomThemeService.make).pipe(Layer.provide(CustomThemeRepository.layer));
}
