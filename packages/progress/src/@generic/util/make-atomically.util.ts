import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';
import * as Reactivity from 'effect/reactivity/Reactivity';
import * as SqlClient from 'effect/sql/SqlClient';

export const makeAtomically = Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    const reactivity = yield* Reactivity.Reactivity;

    return <Success, Failure, Services>(effect: Effect.Effect<Success, Failure, Services>) =>
        Effect.flatMap(Effect.serviceOption(sql.transactionService), transaction =>
            Option.isSome(transaction) ? sql.withTransaction(effect) : reactivity.withBatch(sql.withTransaction(effect))
        );
});
