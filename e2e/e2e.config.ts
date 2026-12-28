import { mobile } from '@e2e-dev/mobile';

import type { E2EConfig } from 'e2e';

export default {
    tests: 'tests/**/*.e2e.ts',
    targets: [
        {
            name: 'ios',
            // Both are set in CI. On your own Mac they are empty, and the booted simulator is used.
            engine: mobile({ platform: 'ios', device: process.env.E2E_DEVICE, session: process.env.E2E_SESSION }),
            app: { bundleId: process.env.E2E_APP_ID ?? 'com.example.myapp' }
        }
    ],
    // A fresh simulator in a small VM needs more than the default 5 seconds.
    assertionTimeout: 30_000,
    retries: Number(process.env.E2E_RETRIES ?? 0)
} satisfies E2EConfig;
