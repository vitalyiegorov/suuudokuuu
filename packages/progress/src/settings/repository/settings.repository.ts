import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Schema from 'effect/Schema';
import * as SqlClient from 'effect/sql/SqlClient';
import * as SqlSchema from 'effect/sql/SqlSchema';

import { SettingsSchema } from '../schema/settings.schema';

import type { SettingsType } from '../type/settings.type';

export class SettingsRepository extends Context.Service<SettingsRepository>()('@suuudokuuu/progress/SettingsRepository', {
    make: Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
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

        return {
            get: findSettings().pipe(Effect.orDie),
            initialize: (settings: SettingsType) => insertSettings(settings).pipe(Effect.orDie),
            replace: (settings: SettingsType) => replaceSettings(settings).pipe(Effect.orDie)
        };
    })
}) {
    static readonly layer = Layer.effect(SettingsRepository, SettingsRepository.make);
}
