import { expect } from 'bun:test';

import { describe, it } from '@effect/vitest';
import * as Effect from 'effect/Effect';
import * as Exit from 'effect/Exit';
import { identity } from 'effect/Function';
import * as SqlClient from 'effect/sql/SqlClient';

import { ProgressTestLayer } from '../layer/progress-test.layer.ts';

import { trackInvalidations } from './track-invalidations.util.ts';

import type { ReactivityKeyEnum } from '../../../src/@generic/enum/reactivity-key.enum.ts';
import type * as Layer from 'effect/Layer';

type ProgressEffectType = Effect.Effect<unknown, never, Layer.Success<typeof ProgressTestLayer>>;

interface AtomicWriteType {
    readonly name: string;
    readonly operation: 'DELETE' | 'INSERT';
    readonly failingTable: string;
    readonly failingCondition?: string;
    readonly changedTables: readonly string[];
    readonly setup: ProgressEffectType;
    readonly write: ProgressEffectType;
}

interface RefreshedKeysType {
    readonly name: string;
    readonly keys: readonly ReactivityKeyEnum[];
    readonly setup: ProgressEffectType;
    readonly write: ProgressEffectType;
}

const readDatabase = Effect.flatMap(SqlClient.SqlClient, sql =>
    Effect.forEach(
        ['current_run', 'difficulty_stats', 'player_stats', 'completed_games', 'custom_themes', 'settings'],
        table => Effect.map(sql.unsafe(`SELECT * FROM ${table}`), rows => [table, rows] as const),
        { concurrency: 1 }
    )
).pipe(
    Effect.map(entries => Object.fromEntries(entries)),
    Effect.orDie
);

const planFailure = (operation: 'DELETE' | 'INSERT', table: string, condition = 'TRUE') =>
    Effect.flatMap(SqlClient.SqlClient, sql =>
        sql.unsafe(
            `CREATE TRIGGER planned_failure BEFORE ${operation} ON ${table} WHEN ${condition} BEGIN SELECT RAISE(ABORT, 'planned failure'); END`
        )
    );

const removeFailure = Effect.flatMap(SqlClient.SqlClient, sql => sql`DROP TRIGGER planned_failure`);

export const describeWriteGuarantees = (
    name: string,
    atomicWrites: readonly AtomicWriteType[],
    refreshedKeys: readonly RefreshedKeysType[]
) => {
    describe(name, () => {
        it.effect.each(atomicWrites)(
            'rolls back $name when its last statement fails',
            ({ operation, failingTable, failingCondition, changedTables, setup, write }) =>
                Effect.gen(function* () {
                    yield* setup;

                    const before = yield* readDatabase;

                    yield* planFailure(operation, failingTable, failingCondition);
                    expect(Exit.isFailure(yield* Effect.exit(write))).toBe(true);
                    expect(yield* readDatabase).toStrictEqual(before);

                    yield* removeFailure;
                    yield* write;

                    const after = yield* readDatabase;

                    for (const table of changedTables) {
                        expect(after[table], table).not.toStrictEqual(before[table]);
                    }
                }).pipe(Effect.provide(ProgressTestLayer))
        );

        it.effect.each(atomicWrites)(
            'refreshes $name only after it commits',
            ({ operation, failingTable, failingCondition, setup, write }) =>
                Effect.gen(function* () {
                    yield* setup;

                    const context = yield* Effect.context<SqlClient.SqlClient>();
                    const readsAtRefresh = yield* trackInvalidations(() => Effect.runSyncExitWith(context)(readDatabase));

                    yield* planFailure(operation, failingTable, failingCondition);

                    expect(Exit.isFailure(yield* Effect.exit(write))).toBe(true);
                    expect(readsAtRefresh).toHaveLength(0);

                    yield* removeFailure;
                    yield* write;

                    const after = Exit.succeed(yield* readDatabase);

                    expect(readsAtRefresh).not.toHaveLength(0);

                    for (const read of readsAtRefresh) {
                        expect(read).toStrictEqual(after);
                    }
                }).pipe(Effect.scoped, Effect.provide(ProgressTestLayer))
        );

        it.effect.each(refreshedKeys)(
            '$name refreshes each of its keys once, but not when an outer transaction rolls back',
            ({ keys, setup, write }) =>
                Effect.gen(function* () {
                    yield* setup;

                    const invalidatedKeys = yield* trackInvalidations(identity);
                    const sql = yield* SqlClient.SqlClient;

                    yield* write.pipe(Effect.andThen(Effect.fail('planned failure')), sql.withTransaction, Effect.flip);

                    expect(invalidatedKeys).toHaveLength(0);

                    yield* write;

                    expect([...invalidatedKeys].sort()).toStrictEqual([...keys].sort());
                }).pipe(Effect.scoped, Effect.provide(ProgressTestLayer))
        );
    });
};
