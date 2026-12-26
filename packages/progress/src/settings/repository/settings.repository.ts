import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Reactivity from 'effect/reactivity/Reactivity';
import * as Schema from 'effect/Schema';
import * as SqlClient from 'effect/sql/SqlClient';
import * as SqlSchema from 'effect/sql/SqlSchema';

import { ReactivityKeyEnum } from '../../@generic/enum/reactivity-key.enum.ts';
import { SettingsSchema } from '../schema/settings.schema.ts';

import type { SettingsType } from '../type/settings.type.ts';

export class SettingsRepository extends Context.Service<SettingsRepository>()('@suuudokuuu/progress/SettingsRepository', {
    make: Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        const reactivity = yield* Reactivity.Reactivity;
        const findSettings = SqlSchema.findOne({
            Request: Schema.Void,
            Result: SettingsSchema,
            execute: () => sql`SELECT * FROM settings`
        });
        const insertSettings = SqlSchema.void({
            Request: SettingsSchema,
            execute: settings => sql`INSERT OR IGNORE INTO settings ${sql.insert({ id: 1, ...settings })}`
        });
        const replaceSettings = SqlSchema.void({
            Request: SettingsSchema,
            execute: settings => sql`INSERT OR REPLACE INTO settings ${sql.insert({ id: 1, ...settings })}`
        });
        const get = findSettings().pipe(Effect.orDie);

        return {
            get,
            initialize: (settings: SettingsType) => insertSettings(settings).pipe(Effect.orDie),
            update: (patch: Partial<SettingsType>) =>
                Effect.flatMap(get, settings => replaceSettings({ ...settings, ...patch })).pipe(
                    Effect.andThen(sql.afterCommit(reactivity.invalidate([ReactivityKeyEnum.Settings]))),
                    sql.withTransaction,
                    Effect.orDie
                )
        };
    })
}) {
    static readonly layer = Layer.effect(SettingsRepository, SettingsRepository.make);
}
