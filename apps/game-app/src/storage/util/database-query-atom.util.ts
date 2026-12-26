import { SettingsService, runDatabaseMigrations } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as Atom from 'effect/reactivity/Atom';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { appAtomRuntime } from '../runtime/app.runtime.ts';

import { getDefaultSettings } from './get-default-settings.util.ts';
import { i18nActivateLanguage } from './i18n-activate-language.util.ts';

import type { AppServices } from '../runtime/app.runtime.ts';
import type { ReactivityKeyEnum } from '@suuudokuuu/progress';

export const databaseBootAtom = appAtomRuntime
    .atom(
        Effect.gen(function* () {
            const settingsService = yield* SettingsService;

            yield* runDatabaseMigrations;
            yield* settingsService.initialize(getDefaultSettings());

            const { language } = yield* settingsService.get;

            yield* i18nActivateLanguage(language).pipe(Effect.tapCause(logErrorCause), Effect.ignoreCause);
        }).pipe(Effect.tapCause(logErrorCause))
    )
    .pipe(Atom.keepAlive);

export const databaseQueryAtom = <A, E>(keys: readonly ReactivityKeyEnum[], effect: Effect.Effect<A, E, AppServices>) =>
    appAtomRuntime.factory.withReactivity(keys)(appAtomRuntime.atom(get => Effect.andThen(get.result(databaseBootAtom), effect)));
