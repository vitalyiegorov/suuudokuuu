import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Reactivity from 'effect/reactivity/Reactivity';
import * as SqlClient from 'effect/sql/SqlClient';

import { ReactivityKeyEnum } from '../../@generic/enum/reactivity-key.enum';
import { SettingsRepository } from '../repository/settings.repository';

import type { SettingsType } from '../type/settings.type';

export class SettingsService extends Context.Service<SettingsService>()('@suuudokuuu/progress/SettingsService', {
    make: Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        const reactivity = yield* Reactivity.Reactivity;
        const settingsRepository = yield* SettingsRepository;

        return {
            get: settingsRepository.get,
            initialize: settingsRepository.initialize,
            update: (patch: Partial<SettingsType>) =>
                reactivity
                    .mutation(
                        [ReactivityKeyEnum.Settings],
                        sql.withTransaction(
                            Effect.flatMap(settingsRepository.get, settings => settingsRepository.replace({ ...settings, ...patch }))
                        )
                    )
                    .pipe(Effect.orDie)
        };
    })
}) {
    static readonly layer = Layer.effect(SettingsService, SettingsService.make).pipe(Layer.provide(SettingsRepository.layer));
}
