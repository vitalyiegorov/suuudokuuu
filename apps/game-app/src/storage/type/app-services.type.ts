import type { appRuntime } from '../runtime/app.runtime.ts';
import type * as ManagedRuntime from 'effect/ManagedRuntime';

export type AppServicesType = ManagedRuntime.ManagedRuntime.Services<typeof appRuntime>;
