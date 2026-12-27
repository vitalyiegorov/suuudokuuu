import type { BetaReleaseType } from './beta-release.type.ts';

export type BetaReleaseStateType =
    | { readonly status: 'loading' }
    | { readonly status: 'ready'; readonly release: BetaReleaseType }
    | { readonly status: 'empty' }
    | { readonly status: 'error' };
