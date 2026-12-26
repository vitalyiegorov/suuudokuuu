import * as Context from 'effect/Context';
import * as Effect from 'effect/Effect';
import * as Layer from 'effect/Layer';
import * as Schema from 'effect/Schema';
import * as SqlClient from 'effect/sql/SqlClient';
import * as SqlSchema from 'effect/sql/SqlSchema';

const StoreReviewSchema = Schema.Struct({ requestedAt: Schema.Number, appVersion: Schema.String });

export class StoreReviewRepository extends Context.Service<StoreReviewRepository>()('@suuudokuuu/progress/StoreReviewRepository', {
    make: Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        const findLastRequest = SqlSchema.findOneOption({
            Request: Schema.Void,
            Result: StoreReviewSchema,
            execute: () => sql`SELECT requested_at, app_version FROM store_review`
        });
        const replaceLastRequest = SqlSchema.void({
            Request: StoreReviewSchema,
            execute: request => sql`INSERT OR REPLACE INTO store_review ${sql.insert({ id: 1, ...request })}`
        });

        return {
            findLastRequest: findLastRequest().pipe(Effect.orDie),
            replaceLastRequest: (request: typeof StoreReviewSchema.Type) => replaceLastRequest(request).pipe(Effect.orDie)
        };
    })
}) {
    static readonly layer = Layer.effect(StoreReviewRepository, StoreReviewRepository.make);
}
